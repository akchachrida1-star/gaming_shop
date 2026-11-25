# app/modules/orders/service.py
import secrets
from collections import defaultdict
from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy import exists, func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.common.db import count_rows
from app.common.enums import OrderStatus
from app.core.exceptions import BadRequestError, NotFoundError
from app.modules.carts import service as cart_service
from app.modules.orders.models import Order, OrderItem
from app.modules.orders.schemas import DeliveryInfo, GuestOrderCreate, OrderCreate
from app.modules.payments import service as payment_service
from app.modules.products.models import Product
from app.modules.users.models import User

ALLOWED_TRANSITIONS: dict[OrderStatus, set[OrderStatus]] = {
    OrderStatus.PENDING: {OrderStatus.CONFIRMED, OrderStatus.CANCELLED},
    OrderStatus.CONFIRMED: {OrderStatus.PROCESSING, OrderStatus.CANCELLED},
    OrderStatus.PROCESSING: {OrderStatus.SHIPPED, OrderStatus.CANCELLED},
    OrderStatus.SHIPPED: {OrderStatus.DELIVERED},
    OrderStatus.DELIVERED: set(),
    OrderStatus.CANCELLED: set(),
}
CUSTOMER_CANCELLABLE = {OrderStatus.PENDING, OrderStatus.CONFIRMED}

# No 0/O or 1/I so order numbers can be read over the phone
_ORDER_NUMBER_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"


# ---------------------------------------------------------------- internals


def _generate_order_number(db: Session) -> str:
    today = datetime.now(timezone.utc).strftime("%y%m%d")
    for _ in range(10):
        suffix = "".join(secrets.choice(_ORDER_NUMBER_ALPHABET) for _ in range(6))
        number = f"GS-{today}-{suffix}"
        if not db.scalar(select(exists().where(Order.order_number == number))):
            return number
    raise RuntimeError("Could not generate a unique order number")


def _lock_products(db: Session, product_ids: list[int]) -> dict[int, Product]:
    """SELECT ... FOR UPDATE in id order (consistent order = no deadlocks).
    populate_existing makes sure we see the freshest stock, not a cached value."""
    rows = db.scalars(
        select(Product)
        .where(Product.id.in_(product_ids))
        .order_by(Product.id)
        .with_for_update()
        .execution_options(populate_existing=True)
    ).all()
    return {p.id: p for p in rows}


def _place_order(
    db: Session, *, delivery: DeliveryInfo, lines: dict[int, int], user: User | None
) -> Order:
    """Validate stock, decrement it, and build the Order + snapshot OrderItems.
    Runs inside the caller's transaction; the caller commits (or rolls back)."""
    ids = sorted(lines)
    products = _lock_products(db, ids)

    items: list[OrderItem] = []
    total = Decimal("0.00")
    for pid in ids:
        quantity = lines[pid]
        product = products.get(pid)
        if product is None or not product.is_active:
            raise BadRequestError(f"Product {pid} is no longer available")
        if product.stock_quantity < quantity:
            raise BadRequestError(
                f"Only {product.stock_quantity} unit(s) of '{product.name}' in stock"
            )

        product.stock_quantity -= quantity
        subtotal = (product.price * quantity).quantize(Decimal("0.01"))
        total += subtotal
        items.append(
            OrderItem(
                product_id=product.id,
                product_name=product.name,   # snapshots: history never changes
                sku=product.sku,
                unit_price=product.price,
                quantity=quantity,
                subtotal=subtotal,
            )
        )

    fields = delivery.model_dump()
    fields["customer_email"] = fields["customer_email"].lower()
    order = Order(
        order_number=_generate_order_number(db),
        user_id=user.id if user else None,
        status=OrderStatus.PENDING,
        total_amount=total,
        items=items,
        **fields,
    )
    db.add(order)
    return order


def _restock(db: Session, order: Order) -> None:
    ids = sorted({i.product_id for i in order.items if i.product_id is not None})
    if not ids:
        return
    products = _lock_products(db, ids)
    for item in order.items:
        product = products.get(item.product_id) if item.product_id else None
        if product is not None:
            product.stock_quantity += item.quantity


def _apply_status(db: Session, order: Order, new_status: OrderStatus) -> Order:
    try:
        if new_status == OrderStatus.CANCELLED:
            _restock(db, order)
            payment_service.fail_pending_payments(db, order.id)
        elif new_status == OrderStatus.DELIVERED:
            payment_service.settle_cod_payments(db, order.id)
        order.status = new_status
        db.commit()
    except Exception:
        db.rollback()
        raise
    return get_order(db, order.id)


# -------------------------------------------------------------------- reads


def get_order(db: Session, order_id: int) -> Order:
    stmt = (
        select(Order)
        .where(Order.id == order_id)
        .options(selectinload(Order.items), selectinload(Order.payments))
        .execution_options(populate_existing=True)
    )
    order = db.scalars(stmt).first()
    if order is None:
        raise NotFoundError("Order not found")
    return order


def get_user_order(db: Session, user: User, order_id: int) -> Order:
    order = get_order(db, order_id)
    if order.user_id != user.id:
        raise NotFoundError("Order not found")  # don't reveal other people's order ids
    return order


def list_user_orders(
    db: Session, user: User, skip: int = 0, limit: int = 20
) -> tuple[list[Order], int]:
    stmt = select(Order).where(Order.user_id == user.id)
    total = count_rows(db, stmt)
    items = db.scalars(
        stmt.order_by(Order.created_at.desc(), Order.id.desc()).offset(skip).limit(limit)
    ).all()
    return list(items), total


def list_orders(
    db: Session,
    *,
    status: OrderStatus | None = None,
    q: str | None = None,
    skip: int = 0,
    limit: int = 20,
) -> tuple[list[Order], int]:
    """Admin listing. `q` matches order number, customer name or email."""
    stmt = select(Order)
    if status is not None:
        stmt = stmt.where(Order.status == status)
    if q:
        stmt = stmt.where(
            or_(
                Order.order_number.icontains(q, autoescape=True),
                Order.customer_name.icontains(q, autoescape=True),
                Order.customer_email.icontains(q, autoescape=True),
            )
        )
    total = count_rows(db, stmt)
    items = db.scalars(
        stmt.order_by(Order.created_at.desc(), Order.id.desc()).offset(skip).limit(limit)
    ).all()
    return list(items), total


def track_order(db: Session, order_number: str, email: str) -> Order:
    """Guest tracking: order number + checkout email. Same error for both mismatches,
    so nobody can probe which order numbers exist."""
    stmt = select(Order.id).where(
        Order.order_number == order_number.strip().upper(),
        func.lower(Order.customer_email) == email.strip().lower(),
    )
    order_id = db.scalar(stmt)
    if order_id is None:
        raise NotFoundError("No order matches that number and email")
    return get_order(db, order_id)


# ----------------------------------------------------------------- checkout


def checkout_registered(db: Session, user: User, data: OrderCreate) -> Order:
    """Turn the user's cart into an order (one transaction: stock, order, empty cart)."""
    cart = cart_service.get_or_create_cart(db, user)
    if not cart.items:
        raise BadRequestError("Your cart is empty")

    lines = {item.product_id: item.quantity for item in cart.items}
    try:
        order = _place_order(db, delivery=data, lines=lines, user=user)
        cart.items.clear()
        cart.updated_at = func.now()
        db.commit()
    except Exception:
        db.rollback()
        raise
    return get_order(db, order.id)


def checkout_guest(db: Session, data: GuestOrderCreate) -> Order:
    """No account, no server-side cart: items come from the request."""
    lines: dict[int, int] = defaultdict(int)
    for item in data.items:
        lines[item.product_id] += item.quantity  # merge duplicate lines

    delivery = DeliveryInfo(**data.model_dump(exclude={"items"}))
    try:
        order = _place_order(db, delivery=delivery, lines=dict(lines), user=None)
        db.commit()
    except Exception:
        db.rollback()
        raise
    return get_order(db, order.id)


# ------------------------------------------------------------------- status


def update_status(db: Session, order_id: int, new_status: OrderStatus) -> Order:
    """Admin status change, validated against ALLOWED_TRANSITIONS.
    Cancelling restores stock; delivering settles cash-on-delivery payments."""
    order = get_order(db, order_id)
    if new_status == order.status:
        return order
    if new_status not in ALLOWED_TRANSITIONS[order.status]:
        raise BadRequestError(
            f"Cannot change order from '{order.status.value}' to '{new_status.value}'"
        )
    return _apply_status(db, order, new_status)


def cancel_order(db: Session, user: User, order_id: int) -> Order:
    order = get_user_order(db, user, order_id)
    if order.status not in CUSTOMER_CANCELLABLE:
        raise BadRequestError("This order can no longer be cancelled")
    return _apply_status(db, order, OrderStatus.CANCELLED)

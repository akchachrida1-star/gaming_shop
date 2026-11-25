# app/modules/carts/service.py
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.common.db import commit
from app.core.exceptions import BadRequestError, NotFoundError
from app.modules.carts.models import Cart, CartItem
from app.modules.carts.schemas import CartItemCreate, CartItemUpdate
from app.modules.products.models import Product
from app.modules.users.models import User


def _load_cart(db: Session, user_id: int) -> Cart | None:
    stmt = (
        select(Cart)
        .where(Cart.user_id == user_id)
        .options(selectinload(Cart.items).selectinload(CartItem.product).selectinload(Product.images))
        .execution_options(populate_existing=True)
    )
    return db.scalars(stmt).first()


def get_or_create_cart(db: Session, user: User) -> Cart:
    cart = _load_cart(db, user.id)
    if cart is None:
        db.add(Cart(user_id=user.id))
        try:
            db.commit()
        except IntegrityError:  # two requests created it at the same time
            db.rollback()
        cart = _load_cart(db, user.id)
    return cart


def get_cart(db: Session, user: User) -> Cart:
    return get_or_create_cart(db, user)


def _check_stock(product: Product, quantity: int) -> None:
    if quantity > product.stock_quantity:
        raise BadRequestError(
            f"Only {product.stock_quantity} unit(s) of '{product.name}' in stock"
        )


def _touch(cart: Cart) -> None:
    cart.updated_at = func.now()


def add_item(db: Session, user: User, data: CartItemCreate) -> Cart:
    product = db.get(Product, data.product_id)
    if product is None or not product.is_active:
        raise NotFoundError("Product not found")

    cart = get_or_create_cart(db, user)
    existing = next((i for i in cart.items if i.product_id == product.id), None)
    new_quantity = (existing.quantity if existing else 0) + data.quantity
    _check_stock(product, new_quantity)

    if existing:
        existing.quantity = new_quantity
    else:
        db.add(CartItem(cart_id=cart.id, product_id=product.id, quantity=data.quantity))
    _touch(cart)
    commit(db, "Item was added concurrently, please retry")
    return _load_cart(db, user.id)


def update_item(db: Session, user: User, item_id: int, data: CartItemUpdate) -> Cart:
    cart = get_or_create_cart(db, user)
    item = next((i for i in cart.items if i.id == item_id), None)
    if item is None:
        raise NotFoundError("Cart item not found")

    _check_stock(item.product, data.quantity)
    item.quantity = data.quantity
    _touch(cart)
    commit(db)
    return _load_cart(db, user.id)


def remove_item(db: Session, user: User, item_id: int) -> Cart:
    cart = get_or_create_cart(db, user)
    item = next((i for i in cart.items if i.id == item_id), None)
    if item is None:
        raise NotFoundError("Cart item not found")

    db.delete(item)
    _touch(cart)
    commit(db)
    return _load_cart(db, user.id)


def clear_cart(db: Session, user: User) -> Cart:
    cart = get_or_create_cart(db, user)
    cart.items.clear()  # delete-orphan removes the rows
    _touch(cart)
    commit(db)
    return _load_cart(db, user.id)

# app/modules/payments/service.py
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.common.db import commit
from app.common.enums import OrderStatus, PaymentMethod, PaymentStatus
from app.core.exceptions import BadRequestError, ConflictError, NotFoundError
from app.modules.orders.models import Order
from app.modules.payments.models import Payment
from app.modules.payments.schemas import PaymentCreate, PaymentStatusUpdate

ALLOWED_TRANSITIONS: dict[PaymentStatus, set[PaymentStatus]] = {
    PaymentStatus.PENDING: {PaymentStatus.PAID, PaymentStatus.FAILED},
    PaymentStatus.PAID: {PaymentStatus.REFUNDED},
    PaymentStatus.FAILED: set(),      # a retry is a NEW Payment row
    PaymentStatus.REFUNDED: set(),
}


def list_order_payments(db: Session, order_id: int) -> list[Payment]:
    return list(
        db.scalars(
            select(Payment).where(Payment.order_id == order_id).order_by(Payment.created_at, Payment.id)
        ).all()
    )


def create_payment(db: Session, order: Order, data: PaymentCreate) -> Payment:
    """Start a payment attempt. The amount always comes from the order, never the client.
    The caller must already have checked that the user may access `order`."""
    if order.status == OrderStatus.CANCELLED:
        raise BadRequestError("Cannot pay for a cancelled order")

    existing = list_order_payments(db, order.id)
    if any(p.status == PaymentStatus.PAID for p in existing):
        raise ConflictError("Order is already paid")
    if any(p.status == PaymentStatus.PENDING for p in existing):
        raise ConflictError("A payment is already pending for this order")

    payment = Payment(
        order_id=order.id,
        method=data.method,
        status=PaymentStatus.PENDING,
        amount=order.total_amount,
    )
    db.add(payment)
    commit(db)
    db.refresh(payment)
    return payment


def update_payment_status(db: Session, payment_id: int, data: PaymentStatusUpdate) -> Payment:
    """Admin / payment-gateway callback."""
    payment = db.get(Payment, payment_id)
    if payment is None:
        raise NotFoundError("Payment not found")
    if data.status == payment.status:
        return payment
    if data.status not in ALLOWED_TRANSITIONS[payment.status]:
        raise BadRequestError(
            f"Cannot change payment from '{payment.status.value}' to '{data.status.value}'"
        )

    payment.status = data.status
    if data.transaction_reference:
        payment.transaction_reference = data.transaction_reference
    commit(db)
    db.refresh(payment)
    return payment


# --- helpers used by the orders service (they do NOT commit; the caller does) ---


def fail_pending_payments(db: Session, order_id: int) -> None:
    db.execute(
        update(Payment)
        .where(Payment.order_id == order_id, Payment.status == PaymentStatus.PENDING)
        .values(status=PaymentStatus.FAILED)
    )


def settle_cod_payments(db: Session, order_id: int) -> None:
    """Cash on delivery is collected when the order is delivered."""
    db.execute(
        update(Payment)
        .where(
            Payment.order_id == order_id,
            Payment.method == PaymentMethod.CASH_ON_DELIVERY,
            Payment.status == PaymentStatus.PENDING,
        )
        .values(status=PaymentStatus.PAID)
    )

# app/modules/payments/router.py
from fastapi import APIRouter, Depends, status

from app.core.dependencies import CurrentUser, DbSession, get_current_admin
from app.modules.orders import service as order_service
from app.modules.payments import service
from app.modules.payments.schemas import (
    GuestPaymentCreate,
    PaymentCreate,
    PaymentRead,
    PaymentStatusUpdate,
)

router = APIRouter(tags=["Payments"])


@router.post(
    "/orders/{order_id}/payments",
    response_model=PaymentRead,
    status_code=status.HTTP_201_CREATED,
)
def pay_order(order_id: int, data: PaymentCreate, user: CurrentUser, db: DbSession):
    """Start a payment for one of MY orders. The amount is taken from the order."""
    order = order_service.get_user_order(db, user, order_id)
    return service.create_payment(db, order, data)


@router.get("/orders/{order_id}/payments", response_model=list[PaymentRead])
def order_payments(order_id: int, user: CurrentUser, db: DbSession):
    order = order_service.get_user_order(db, user, order_id)
    return service.list_order_payments(db, order.id)


@router.post(
    "/payments/guest", response_model=PaymentRead, status_code=status.HTTP_201_CREATED
)
def pay_guest_order(data: GuestPaymentCreate, db: DbSession):
    """Guest pays for an order, proving ownership with order number + email."""
    order = order_service.track_order(db, data.order_number, data.email)
    return service.create_payment(db, order, PaymentCreate(method=data.method))


@router.patch(
    "/admin/payments/{payment_id}",
    response_model=PaymentRead,
    tags=["Payments (admin)"],
    dependencies=[Depends(get_current_admin)],
)
def admin_update_payment(payment_id: int, data: PaymentStatusUpdate, db: DbSession):
    """Mark a payment paid / failed / refunded (or call this from a gateway webhook)."""
    return service.update_payment_status(db, payment_id, data)
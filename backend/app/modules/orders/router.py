# app/modules/orders/router.py
from typing import Annotated

from fastapi import APIRouter, Depends, status

from app.common.enums import OrderStatus
from app.common.pagination import Page, PageParams
from app.core.dependencies import CurrentUser, DbSession, get_current_admin
from app.modules.orders import service
from app.modules.orders.schemas import (
    GuestOrderCreate,
    OrderCreate,
    OrderRead,
    OrderStatusUpdate,
    OrderSummary,
    OrderTrackRequest,
)

router = APIRouter(prefix="/orders", tags=["Orders"])
admin_router = APIRouter(
    prefix="/admin/orders",
    tags=["Orders (admin)"],
    dependencies=[Depends(get_current_admin)],
)
Paging = Annotated[PageParams, Depends()]


def _page(items, total, page: PageParams) -> dict:
    return {"items": items, "total": total, "skip": page.skip, "limit": page.limit}


# ------------------------------------------------- checkout & tracking


@router.post("/checkout", response_model=OrderRead, status_code=status.HTTP_201_CREATED)
def checkout(data: OrderCreate, user: CurrentUser, db: DbSession):
    """Registered checkout: the order is built from the user's cart."""
    return service.checkout_registered(db, user, data)


@router.post("/guest-checkout", response_model=OrderRead, status_code=status.HTTP_201_CREATED)
def guest_checkout(data: GuestOrderCreate, db: DbSession):
    """Guest checkout: no token needed, items are sent in the body."""
    return service.checkout_guest(db, data)


@router.post("/track", response_model=OrderRead)
def track_order(data: OrderTrackRequest, db: DbSession):
    """Guest tracking with order number + checkout email (POST keeps the email out of URLs/logs)."""
    return service.track_order(db, data.order_number, data.email)


# ------------------------------------------------------- my orders


@router.get("", response_model=Page[OrderSummary])
def my_orders(user: CurrentUser, db: DbSession, page: Paging):
    items, total = service.list_user_orders(db, user, page.skip, page.limit)
    return _page(items, total, page)


@router.get("/{order_id}", response_model=OrderRead)
def my_order(order_id: int, user: CurrentUser, db: DbSession):
    return service.get_user_order(db, user, order_id)


@router.post("/{order_id}/cancel", response_model=OrderRead)
def cancel_order(order_id: int, user: CurrentUser, db: DbSession):
    """Allowed while the order is pending or confirmed. Restores stock."""
    return service.cancel_order(db, user, order_id)


# ------------------------------------------------------------ admin


@admin_router.get("", response_model=Page[OrderSummary])
def admin_list_orders(
    db: DbSession,
    page: Paging,
    status: OrderStatus | None = None,
    q: str | None = None,
):
    """`q` searches order number, customer name and email."""
    items, total = service.list_orders(db, status=status, q=q, skip=page.skip, limit=page.limit)
    return _page(items, total, page)


@admin_router.get("/{order_id}", response_model=OrderRead)
def admin_get_order(order_id: int, db: DbSession):
    return service.get_order(db, order_id)


@admin_router.patch("/{order_id}/status", response_model=OrderRead)
def admin_update_status(order_id: int, data: OrderStatusUpdate, db: DbSession):
    return service.update_status(db, order_id, data.status)
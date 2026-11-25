# app/modules/orders/schemas.py
from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.common.enums import OrderStatus
from app.modules.payments.schemas import PaymentRead


class DeliveryInfo(BaseModel):
    customer_name: str = Field(min_length=2, max_length=150)
    customer_email: EmailStr
    customer_phone: str = Field(min_length=6, max_length=30)
    delivery_address: str = Field(min_length=5)
    city: str = Field(min_length=1, max_length=100)
    postal_code: Optional[str] = Field(default=None, max_length=20)


class OrderCreate(DeliveryInfo):
    """Registered checkout: items come from the user's server-side cart."""


class GuestOrderItem(BaseModel):
    product_id: int
    quantity: int = Field(ge=1)


class GuestOrderCreate(DeliveryInfo):
    """Guest checkout: items are sent by the client (no account, no server cart)."""

    items: list[GuestOrderItem] = Field(min_length=1)


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


class OrderTrackRequest(BaseModel):
    """Guest tracking: order number + the email used at checkout."""

    order_number: str
    email: EmailStr


class OrderItemRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: Optional[int] = None
    product_name: str
    sku: str
    unit_price: Decimal
    quantity: int
    subtotal: Decimal


class OrderSummary(BaseModel):
    """Row in 'my orders' / admin order list."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    order_number: str
    status: OrderStatus
    total_amount: Decimal
    created_at: datetime


class OrderRead(DeliveryInfo):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_number: str
    user_id: Optional[int] = None
    status: OrderStatus
    total_amount: Decimal
    created_at: datetime
    updated_at: datetime
    items: list[OrderItemRead] = []
    payments: list[PaymentRead] = []

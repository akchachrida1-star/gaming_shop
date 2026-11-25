# app/modules/payments/schemas.py
from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.common.enums import PaymentMethod, PaymentStatus


class PaymentCreate(BaseModel):
    """order_id comes from the URL; amount is taken from the order, never from the client."""

    method: PaymentMethod


class GuestPaymentCreate(BaseModel):
    """A guest proves ownership of the order with order number + checkout email."""

    order_number: str
    email: EmailStr
    method: PaymentMethod


class PaymentStatusUpdate(BaseModel):
    status: PaymentStatus
    transaction_reference: Optional[str] = Field(default=None, max_length=100)


class PaymentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_id: int
    method: PaymentMethod
    status: PaymentStatus
    amount: Decimal
    transaction_reference: Optional[str] = None
    created_at: datetime
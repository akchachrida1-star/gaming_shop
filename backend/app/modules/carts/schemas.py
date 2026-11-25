# app/modules/carts/schemas.py
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, computed_field

from app.modules.products.schemas import ProductSummary


class CartItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1)


class CartItemUpdate(BaseModel):
    quantity: int = Field(ge=1)


class CartItemRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int
    quantity: int
    product: ProductSummary

    @computed_field
    @property
    def subtotal(self) -> Decimal:
        return self.product.price * self.quantity


class CartRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    items: list[CartItemRead] = []

    @computed_field
    @property
    def total_amount(self) -> Decimal:
        return sum((item.subtotal for item in self.items), Decimal("0.00"))

    @computed_field
    @property
    def total_items(self) -> int:
        return sum(item.quantity for item in self.items)

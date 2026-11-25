# app/modules/products/schemas.py
from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.modules.brands.schemas import BrandRead
from app.modules.categories.schemas import CategoryRead
from app.modules.game_details.schemas import GameDetailRead

# ---------- Images ----------


class ProductImageBase(BaseModel):
    image_url: str = Field(max_length=500)
    is_primary: bool = False
    display_order: int = Field(default=0, ge=0)
    alt_text: Optional[str] = Field(default=None, max_length=255)


class ProductImageCreate(ProductImageBase):
    pass


class ProductImageUpdate(BaseModel):
    image_url: Optional[str] = Field(default=None, max_length=500)
    is_primary: Optional[bool] = None
    display_order: Optional[int] = Field(default=None, ge=0)
    alt_text: Optional[str] = Field(default=None, max_length=255)


class ProductImageRead(ProductImageBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int


# ---------- Products ----------


class ProductBase(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    description: Optional[str] = None
    sku: str = Field(min_length=1, max_length=64)
    price: Decimal = Field(ge=0, max_digits=10, decimal_places=2)
    stock_quantity: int = Field(default=0, ge=0)
    category_id: int
    brand_id: Optional[int] = None
    is_active: bool = True


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    description: Optional[str] = None
    sku: Optional[str] = Field(default=None, min_length=1, max_length=64)
    price: Optional[Decimal] = Field(default=None, ge=0, max_digits=10, decimal_places=2)
    stock_quantity: Optional[int] = Field(default=None, ge=0)
    category_id: Optional[int] = None
    brand_id: Optional[int] = None
    is_active: Optional[bool] = None


class ProductSummary(BaseModel):
    """Light version used in lists, carts and order displays."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    sku: str
    price: Decimal
    stock_quantity: int
    is_active: bool
    images: list[ProductImageRead] = []


class ProductRead(ProductBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
    category: CategoryRead
    brand: Optional[BrandRead] = None
    images: list[ProductImageRead] = []
    game_detail: Optional[GameDetailRead] = None

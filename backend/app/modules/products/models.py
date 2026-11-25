# app/modules/products/models.py
from decimal import Decimal
from typing import TYPE_CHECKING, Optional

from sqlalchemy import (
    CheckConstraint,
    ForeignKey,
    Index,
    Numeric,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import expression

from app.database.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.modules.brands.models import Brand
    from app.modules.categories.models import Category
    from app.modules.game_details.models import GameDetail


class Product(TimestampMixin, Base):
    __tablename__ = "products"
    __table_args__ = (
        CheckConstraint("price >= 0", name="price_non_negative"),
        CheckConstraint("stock_quantity >= 0", name="stock_non_negative"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(255), index=True)
    description: Mapped[Optional[str]] = mapped_column(Text)
    sku: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    price: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    stock_quantity: Mapped[int] = mapped_column(default=0, server_default="0")
    category_id: Mapped[int] = mapped_column(
        ForeignKey("categories.id", ondelete="RESTRICT"), index=True
    )
    brand_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("brands.id", ondelete="RESTRICT"), index=True
    )
    is_active: Mapped[bool] = mapped_column(
        default=True, server_default=expression.true()
    )

    category: Mapped["Category"] = relationship(back_populates="products")
    brand: Mapped[Optional["Brand"]] = relationship(back_populates="products")
    images: Mapped[list["ProductImage"]] = relationship(
        back_populates="product",
        cascade="all, delete-orphan",
        order_by="ProductImage.display_order",
    )
    # 1 Product -> 0..1 GameDetail (only for video games)
    game_detail: Mapped[Optional["GameDetail"]] = relationship(
        back_populates="product", uselist=False, cascade="all, delete-orphan"
    )


class ProductImage(Base):
    """Images live in file/object storage; PostgreSQL only stores the URL/path."""

    __tablename__ = "product_images"
    __table_args__ = (
        # At most one primary image per product
        Index(
            "uq_product_images_one_primary",
            "product_id",
            unique=True,
            postgresql_where=expression.text("is_primary"),
            sqlite_where=expression.text("is_primary"),
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id", ondelete="CASCADE"), index=True
    )
    image_url: Mapped[str] = mapped_column(String(500))
    is_primary: Mapped[bool] = mapped_column(
        default=False, server_default=expression.false()
    )
    display_order: Mapped[int] = mapped_column(default=0, server_default="0")
    alt_text: Mapped[Optional[str]] = mapped_column(String(255))

    product: Mapped["Product"] = relationship(back_populates="images")

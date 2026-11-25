# app/modules/brands/models.py
from typing import TYPE_CHECKING, Optional

from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

if TYPE_CHECKING:
    from app.modules.products.models import Product


class Brand(Base):
    __tablename__ = "brands"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    description: Mapped[Optional[str]] = mapped_column(Text)

    # passive_deletes="all": never let the ORM silently NULL products' brand_id;
    # the database's RESTRICT rule decides.
    products: Mapped[list["Product"]] = relationship(
        back_populates="brand", passive_deletes="all"
    )

# app/modules/game_details/models.py
from datetime import date
from typing import TYPE_CHECKING, Optional

from sqlalchemy import Date, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

if TYPE_CHECKING:
    from app.modules.platforms.models import Platform
    from app.modules.products.models import Product


class GameDetail(Base):
    """Game-specific attributes. One row per game Product (unique product_id).

    Each platform version of a game (PS5, Switch, ...) is its own Product.
    """

    __tablename__ = "game_details"

    id: Mapped[int] = mapped_column(primary_key=True)
    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id", ondelete="CASCADE"), unique=True
    )
    platform_id: Mapped[int] = mapped_column(
        ForeignKey("platforms.id", ondelete="RESTRICT"), index=True
    )
    publisher: Mapped[Optional[str]] = mapped_column(String(150))
    developer: Mapped[Optional[str]] = mapped_column(String(150))
    genre: Mapped[Optional[str]] = mapped_column(String(100), index=True)
    release_date: Mapped[Optional[date]] = mapped_column(Date)
    edition: Mapped[str] = mapped_column(
        String(100), default="Standard", server_default="Standard"
    )

    product: Mapped["Product"] = relationship(back_populates="game_detail")
    platform: Mapped["Platform"] = relationship(back_populates="game_details")

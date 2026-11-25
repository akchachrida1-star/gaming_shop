# app/modules/platforms/models.py
from typing import TYPE_CHECKING, Optional

from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

if TYPE_CHECKING:
    from app.modules.game_details.models import GameDetail


class Platform(Base):
    """PlayStation 5, Xbox Series X, Nintendo Switch, PC..."""

    __tablename__ = "platforms"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    manufacturer: Mapped[Optional[str]] = mapped_column(String(100))
    description: Mapped[Optional[str]] = mapped_column(Text)

    game_details: Mapped[list["GameDetail"]] = relationship(
        back_populates="platform", passive_deletes="all"
    )

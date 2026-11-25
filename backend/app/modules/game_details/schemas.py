# app/modules/game_details/schemas.py
from datetime import date
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.modules.platforms.schemas import PlatformRead


class GameDetailBase(BaseModel):
    platform_id: int
    publisher: Optional[str] = Field(default=None, max_length=150)
    developer: Optional[str] = Field(default=None, max_length=150)
    genre: Optional[str] = Field(default=None, max_length=100)
    release_date: Optional[date] = None
    edition: str = Field(default="Standard", max_length=100)


class GameDetailCreate(GameDetailBase):
    product_id: int


class GameDetailUpdate(BaseModel):
    platform_id: Optional[int] = None
    publisher: Optional[str] = Field(default=None, max_length=150)
    developer: Optional[str] = Field(default=None, max_length=150)
    genre: Optional[str] = Field(default=None, max_length=100)
    release_date: Optional[date] = None
    edition: Optional[str] = Field(default=None, max_length=100)


class GameDetailRead(GameDetailBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int
    platform: PlatformRead

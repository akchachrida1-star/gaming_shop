# app/modules/platforms/schemas.py
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class PlatformBase(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    manufacturer: Optional[str] = Field(default=None, max_length=100)
    description: Optional[str] = None


class PlatformCreate(PlatformBase):
    pass


class PlatformUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    manufacturer: Optional[str] = Field(default=None, max_length=100)
    description: Optional[str] = None


class PlatformRead(PlatformBase):
    model_config = ConfigDict(from_attributes=True)

    id: int

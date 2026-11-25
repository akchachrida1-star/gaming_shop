# app/common/pagination.py
from typing import Generic, TypeVar

from fastapi import Query
from pydantic import BaseModel

T = TypeVar("T")


class Page(BaseModel, Generic[T]):
    items: list[T]
    total: int
    skip: int
    limit: int


class PageParams:
    """Use in routes:  `page: Annotated[PageParams, Depends()]`"""

    def __init__(
        self,
        skip: int = Query(0, ge=0, description="Rows to skip"),
        limit: int = Query(20, ge=1, le=100, description="Page size (max 100)"),
    ) -> None:
        self.skip = skip
        self.limit = limit
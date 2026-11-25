# app/modules/brands/service.py
from sqlalchemy import exists, func, select
from sqlalchemy.orm import Session

from app.common.db import commit
from app.core.exceptions import ConflictError, NotFoundError
from app.modules.brands.models import Brand
from app.modules.brands.schemas import BrandCreate, BrandUpdate
from app.modules.products.models import Product


def get_brand(db: Session, brand_id: int) -> Brand:
    brand = db.get(Brand, brand_id)
    if brand is None:
        raise NotFoundError("Brand not found")
    return brand


def list_brands(db: Session) -> list[Brand]:
    return list(db.scalars(select(Brand).order_by(Brand.name)).all())


def _ensure_name_free(db: Session, name: str, exclude_id: int | None = None) -> None:
    stmt = select(Brand.id).where(func.lower(Brand.name) == name.lower())
    if exclude_id is not None:
        stmt = stmt.where(Brand.id != exclude_id)
    if db.scalar(stmt) is not None:
        raise ConflictError(f"Brand '{name}' already exists")


def create_brand(db: Session, data: BrandCreate) -> Brand:
    _ensure_name_free(db, data.name)
    brand = Brand(**data.model_dump())
    db.add(brand)
    commit(db, "Brand already exists")
    db.refresh(brand)
    return brand


def update_brand(db: Session, brand_id: int, data: BrandUpdate) -> Brand:
    brand = get_brand(db, brand_id)
    changes = data.model_dump(exclude_unset=True)
    if changes.get("name") is None:
        changes.pop("name", None)
    if "name" in changes:
        _ensure_name_free(db, changes["name"], exclude_id=brand.id)
    for field, value in changes.items():
        setattr(brand, field, value)
    commit(db, "Brand already exists")
    db.refresh(brand)
    return brand


def delete_brand(db: Session, brand_id: int) -> None:
    brand = get_brand(db, brand_id)
    if db.scalar(select(exists().where(Product.brand_id == brand_id))):
        raise ConflictError("Brand is still used by products")
    db.delete(brand)
    commit(db, "Brand is still used by products")

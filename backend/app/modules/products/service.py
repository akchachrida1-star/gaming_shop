# app/modules/products/service.py
from decimal import Decimal

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session, joinedload, selectinload

from app.common.db import commit, count_rows
from app.core.exceptions import BadRequestError, ConflictError, NotFoundError
from app.modules.brands.models import Brand
from app.modules.categories.models import Category
from app.modules.categories.service import get_category_and_descendant_ids
from app.modules.game_details.models import GameDetail
from app.modules.products.models import Product, ProductImage
from app.modules.products.schemas import (
    ProductCreate,
    ProductImageCreate,
    ProductImageUpdate,
    ProductUpdate,
)

SORT_OPTIONS = {
    "newest": Product.created_at.desc(),
    "price_asc": Product.price.asc(),
    "price_desc": Product.price.desc(),
    "name": Product.name.asc(),
}

_NON_NULLABLE = {"name", "sku", "price", "stock_quantity", "category_id", "is_active"}


# ----------------------------------------------------------------- reads


def list_products(
    db: Session,
    *,
    q: str | None = None,
    category_id: int | None = None,
    brand_id: int | None = None,
    platform_id: int | None = None,
    min_price: Decimal | None = None,
    max_price: Decimal | None = None,
    in_stock: bool = False,
    include_inactive: bool = False,
    sort: str = "newest",
    skip: int = 0,
    limit: int = 20,
) -> tuple[list[Product], int]:
    """Public catalogue listing. `category_id` includes all subcategories.
    Pass include_inactive=True from admin endpoints only."""
    if sort not in SORT_OPTIONS:
        raise BadRequestError(f"Invalid sort. Choose one of: {', '.join(SORT_OPTIONS)}")

    stmt = select(Product)
    if not include_inactive:
        stmt = stmt.where(Product.is_active.is_(True))
    if q:
        stmt = stmt.where(
            Product.name.icontains(q, autoescape=True) | Product.sku.icontains(q, autoescape=True)
        )
    if category_id is not None:
        stmt = stmt.where(Product.category_id.in_(get_category_and_descendant_ids(db, category_id)))
    if brand_id is not None:
        stmt = stmt.where(Product.brand_id == brand_id)
    if platform_id is not None:
        stmt = stmt.join(GameDetail, GameDetail.product_id == Product.id).where(
            GameDetail.platform_id == platform_id
        )
    if min_price is not None:
        stmt = stmt.where(Product.price >= min_price)
    if max_price is not None:
        stmt = stmt.where(Product.price <= max_price)
    if in_stock:
        stmt = stmt.where(Product.stock_quantity > 0)

    total = count_rows(db, stmt)
    items = db.scalars(
        stmt.options(selectinload(Product.images))
        .order_by(SORT_OPTIONS[sort], Product.id)
        .offset(skip)
        .limit(limit)
    ).all()
    return list(items), total


def get_product(db: Session, product_id: int, include_inactive: bool = False) -> Product:
    stmt = (
        select(Product)
        .where(Product.id == product_id)
        .options(
            selectinload(Product.images),
            joinedload(Product.category),
            joinedload(Product.brand),
            joinedload(Product.game_detail).joinedload(GameDetail.platform),
        )
        .execution_options(populate_existing=True)
    )
    product = db.scalars(stmt).unique().first()
    if product is None or (not product.is_active and not include_inactive):
        raise NotFoundError("Product not found")
    return product


# ---------------------------------------------------------------- writes


def _ensure_category(db: Session, category_id: int) -> None:
    if db.get(Category, category_id) is None:
        raise BadRequestError(f"Category {category_id} does not exist")


def _ensure_brand(db: Session, brand_id: int) -> None:
    if db.get(Brand, brand_id) is None:
        raise BadRequestError(f"Brand {brand_id} does not exist")


def _ensure_sku_free(db: Session, sku: str, exclude_id: int | None = None) -> None:
    stmt = select(Product.id).where(func.lower(Product.sku) == sku.lower())
    if exclude_id is not None:
        stmt = stmt.where(Product.id != exclude_id)
    if db.scalar(stmt) is not None:
        raise ConflictError(f"SKU '{sku}' already exists")


def create_product(db: Session, data: ProductCreate) -> Product:
    _ensure_category(db, data.category_id)
    if data.brand_id is not None:
        _ensure_brand(db, data.brand_id)
    _ensure_sku_free(db, data.sku)

    product = Product(**data.model_dump())
    db.add(product)
    commit(db, "SKU already exists")
    return get_product(db, product.id, include_inactive=True)


def update_product(db: Session, product_id: int, data: ProductUpdate) -> Product:
    product = get_product(db, product_id, include_inactive=True)
    changes = data.model_dump(exclude_unset=True)

    for field in _NON_NULLABLE & changes.keys():
        if changes[field] is None:
            raise BadRequestError(f"'{field}' cannot be null")

    if "category_id" in changes:
        _ensure_category(db, changes["category_id"])
    if changes.get("brand_id") is not None:
        _ensure_brand(db, changes["brand_id"])
    if "sku" in changes:
        _ensure_sku_free(db, changes["sku"], exclude_id=product.id)

    for field, value in changes.items():
        setattr(product, field, value)
    commit(db, "SKU already exists")
    return get_product(db, product_id, include_inactive=True)


def delete_product(db: Session, product_id: int) -> list[str]:
    """Hard delete. Past orders are safe: OrderItem keeps its own name/SKU/price snapshot.
    To just hide a product, set is_active=False instead.
    Returns the image URLs so the router can remove uploaded files once the row is gone."""
    product = get_product(db, product_id, include_inactive=True)
    urls = [image.image_url for image in product.images]
    db.delete(product)
    commit(db, "Product cannot be deleted")
    return urls


# ---------------------------------------------------------------- images


def _get_image(db: Session, product_id: int, image_id: int) -> ProductImage:
    image = db.scalar(
        select(ProductImage).where(
            ProductImage.id == image_id, ProductImage.product_id == product_id
        )
    )
    if image is None:
        raise NotFoundError("Image not found")
    return image


def _clear_primary(db: Session, product_id: int) -> None:
    # Must run before the new primary is written (partial unique index).
    db.execute(
        update(ProductImage)
        .where(ProductImage.product_id == product_id, ProductImage.is_primary.is_(True))
        .values(is_primary=False)
    )


def add_image(db: Session, product_id: int, data: ProductImageCreate) -> ProductImage:
    get_product(db, product_id, include_inactive=True)
    has_images = db.scalar(
        select(func.count()).select_from(ProductImage).where(ProductImage.product_id == product_id)
    )
    make_primary = data.is_primary or not has_images  # first image is always primary
    if make_primary:
        _clear_primary(db, product_id)

    image = ProductImage(
        product_id=product_id,
        image_url=data.image_url,
        is_primary=make_primary,
        display_order=data.display_order,
        alt_text=data.alt_text,
    )
    db.add(image)
    commit(db)
    db.refresh(image)
    return image


def update_image(
    db: Session, product_id: int, image_id: int, data: ProductImageUpdate
) -> ProductImage:
    image = _get_image(db, product_id, image_id)
    changes = data.model_dump(exclude_unset=True)

    if changes.get("image_url") is None:
        changes.pop("image_url", None)
    if changes.get("display_order") is None:
        changes.pop("display_order", None)

    if "is_primary" in changes:
        if changes["is_primary"] is True and not image.is_primary:
            _clear_primary(db, product_id)
        elif changes["is_primary"] is False and image.is_primary:
            raise BadRequestError("Make another image primary instead")
        elif changes["is_primary"] is None:
            changes.pop("is_primary")

    for field, value in changes.items():
        setattr(image, field, value)
    commit(db)
    db.refresh(image)
    return image


def delete_image(db: Session, product_id: int, image_id: int) -> str:
    """Returns the deleted image's URL so the router can remove the uploaded file."""
    image = _get_image(db, product_id, image_id)
    url = image.image_url
    was_primary = image.is_primary
    db.delete(image)
    db.flush()

    if was_primary:  # promote the next image so the product keeps a primary
        next_image = db.scalar(
            select(ProductImage)
            .where(ProductImage.product_id == product_id)
            .order_by(ProductImage.display_order, ProductImage.id)
            .limit(1)
        )
        if next_image is not None:
            next_image.is_primary = True
    commit(db)
    return url

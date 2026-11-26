# app/modules/products/router.py
from dataclasses import asdict, dataclass
from decimal import Decimal
from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, Query, Response, UploadFile, status

from app.common import storage
from app.common.pagination import Page, PageParams
from app.core.dependencies import DbSession, get_current_admin
from app.modules.products import service
from app.modules.products.schemas import (
    ProductCreate,
    ProductImageCreate,
    ProductImageRead,
    ProductImageUpdate,
    ProductRead,
    ProductSummary,
    ProductUpdate,
)

router = APIRouter(prefix="/products", tags=["Products"])
admin_router = APIRouter(
    prefix="/admin/products",
    tags=["Products (admin)"],
    dependencies=[Depends(get_current_admin)],
)
admin_only = [Depends(get_current_admin)]


@dataclass
class ProductFilters:
    q: str | None = Query(None, description="Search in name or SKU")
    category_id: int | None = Query(None, description="Includes all subcategories")
    brand_id: int | None = None
    platform_id: int | None = Query(None, description="Only games for this platform")
    min_price: Decimal | None = Query(None, ge=0)
    max_price: Decimal | None = Query(None, ge=0)
    in_stock: bool = False
    sort: str = Query("newest", description="newest | price_asc | price_desc | name")


Filters = Annotated[ProductFilters, Depends()]
Paging = Annotated[PageParams, Depends()]


def _page(items, total, page: PageParams) -> dict:
    return {"items": items, "total": total, "skip": page.skip, "limit": page.limit}


# ------------------------------------------------------------- public


@router.get("", response_model=Page[ProductSummary])
def list_products(db: DbSession, filters: Filters, page: Paging):
    items, total = service.list_products(db, **asdict(filters), skip=page.skip, limit=page.limit)
    return _page(items, total, page)


@router.get("/{product_id}", response_model=ProductRead)
def get_product(product_id: int, db: DbSession):
    return service.get_product(db, product_id)


# -------------------------------------------------------------- admin


@admin_router.get("", response_model=Page[ProductSummary])
def admin_list_products(db: DbSession, filters: Filters, page: Paging):
    """Same filters as the public list, but includes inactive products."""
    items, total = service.list_products(
        db, **asdict(filters), include_inactive=True, skip=page.skip, limit=page.limit
    )
    return _page(items, total, page)


@admin_router.get("/{product_id}", response_model=ProductRead)
def admin_get_product(product_id: int, db: DbSession):
    return service.get_product(db, product_id, include_inactive=True)


@router.post(
    "", response_model=ProductRead, status_code=status.HTTP_201_CREATED, dependencies=admin_only
)
def create_product(data: ProductCreate, db: DbSession):
    return service.create_product(db, data)


@router.patch("/{product_id}", response_model=ProductRead, dependencies=admin_only)
def update_product(product_id: int, data: ProductUpdate, db: DbSession):
    return service.update_product(db, product_id, data)


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=admin_only)
def delete_product(product_id: int, db: DbSession):
    for url in service.delete_product(db, product_id):
        storage.delete_stored_file(url)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ------------------------------------------------------------- images


@router.post(
    "/{product_id}/images",
    response_model=ProductImageRead,
    status_code=status.HTTP_201_CREATED,
    dependencies=admin_only,
)
def add_image(product_id: int, data: ProductImageCreate, db: DbSession):
    return service.add_image(db, product_id, data)


@router.post(
    "/{product_id}/images/upload",
    response_model=ProductImageRead,
    status_code=status.HTTP_201_CREATED,
    dependencies=admin_only,
)
def upload_image(
    product_id: int,
    db: DbSession,
    file: Annotated[UploadFile, File(description="JPEG, PNG or WebP, max 5 MB")],
    alt_text: Annotated[str | None, Form(max_length=255)] = None,
    is_primary: Annotated[bool, Form()] = False,
    display_order: Annotated[int, Form(ge=0)] = 0,
):
    """Upload an image file for a product (multipart/form-data)."""
    service.get_product(db, product_id, include_inactive=True)  # 404 before anything is written
    url = storage.save_product_image(file)
    try:
        return service.add_image(
            db,
            product_id,
            ProductImageCreate(
                image_url=url,
                alt_text=alt_text or None,
                is_primary=is_primary,
                display_order=display_order,
            ),
        )
    except Exception:
        storage.delete_stored_file(url)  # no orphan file if the database refused the row
        raise


@router.patch(
    "/{product_id}/images/{image_id}", response_model=ProductImageRead, dependencies=admin_only
)
def update_image(product_id: int, image_id: int, data: ProductImageUpdate, db: DbSession):
    return service.update_image(db, product_id, image_id, data)


@router.delete(
    "/{product_id}/images/{image_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=admin_only,
)
def delete_image(product_id: int, image_id: int, db: DbSession):
    storage.delete_stored_file(service.delete_image(db, product_id, image_id))
    return Response(status_code=status.HTTP_204_NO_CONTENT)

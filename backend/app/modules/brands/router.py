# app/modules/brands/router.py
from fastapi import APIRouter, Depends, Response, status

from app.core.dependencies import DbSession, get_current_admin
from app.modules.brands import service
from app.modules.brands.schemas import BrandCreate, BrandRead, BrandUpdate

router = APIRouter(prefix="/brands", tags=["Brands"])
admin_only = [Depends(get_current_admin)]


@router.get("", response_model=list[BrandRead])
def list_brands(db: DbSession):
    return service.list_brands(db)


@router.get("/{brand_id}", response_model=BrandRead)
def get_brand(brand_id: int, db: DbSession):
    return service.get_brand(db, brand_id)


@router.post(
    "", response_model=BrandRead, status_code=status.HTTP_201_CREATED, dependencies=admin_only
)
def create_brand(data: BrandCreate, db: DbSession):
    return service.create_brand(db, data)


@router.patch("/{brand_id}", response_model=BrandRead, dependencies=admin_only)
def update_brand(brand_id: int, data: BrandUpdate, db: DbSession):
    return service.update_brand(db, brand_id, data)


@router.delete("/{brand_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=admin_only)
def delete_brand(brand_id: int, db: DbSession):
    service.delete_brand(db, brand_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
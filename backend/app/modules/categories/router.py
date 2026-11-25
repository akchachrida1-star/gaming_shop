# app/modules/categories/router.py
from fastapi import APIRouter, Depends, Response, status

from app.core.dependencies import DbSession, get_current_admin
from app.modules.categories import service
from app.modules.categories.schemas import (
    CategoryCreate,
    CategoryRead,
    CategoryTree,
    CategoryUpdate,
)

router = APIRouter(prefix="/categories", tags=["Categories"])
admin_only = [Depends(get_current_admin)]


@router.get("", response_model=list[CategoryRead])
def list_categories(db: DbSession):
    return service.list_categories(db)


# Declared before "/{category_id}" so "tree" is not parsed as an id
@router.get("/tree", response_model=list[CategoryTree])
def category_tree(db: DbSession):
    return service.get_category_tree(db)


@router.get("/{category_id}", response_model=CategoryRead)
def get_category(category_id: int, db: DbSession):
    return service.get_category(db, category_id)


@router.post(
    "",
    response_model=CategoryRead,
    status_code=status.HTTP_201_CREATED,
    dependencies=admin_only,
)
def create_category(data: CategoryCreate, db: DbSession):
    return service.create_category(db, data)


@router.patch("/{category_id}", response_model=CategoryRead, dependencies=admin_only)
def update_category(category_id: int, data: CategoryUpdate, db: DbSession):
    return service.update_category(db, category_id, data)


@router.delete(
    "/{category_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=admin_only
)
def delete_category(category_id: int, db: DbSession):
    service.delete_category(db, category_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
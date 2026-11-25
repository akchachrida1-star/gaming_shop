# app/modules/carts/router.py
from fastapi import APIRouter, status

from app.core.dependencies import CurrentUser, DbSession
from app.modules.carts import service
from app.modules.carts.schemas import CartItemCreate, CartItemUpdate, CartRead

router = APIRouter(prefix="/cart", tags=["Cart"])


@router.get("", response_model=CartRead)
def get_cart(user: CurrentUser, db: DbSession):
    return service.get_cart(db, user)


@router.post("/items", response_model=CartRead, status_code=status.HTTP_201_CREATED)
def add_item(data: CartItemCreate, user: CurrentUser, db: DbSession):
    """Adding a product that is already in the cart increases its quantity."""
    return service.add_item(db, user, data)


@router.patch("/items/{item_id}", response_model=CartRead)
def update_item(item_id: int, data: CartItemUpdate, user: CurrentUser, db: DbSession):
    return service.update_item(db, user, item_id, data)


@router.delete("/items/{item_id}", response_model=CartRead)
def remove_item(item_id: int, user: CurrentUser, db: DbSession):
    return service.remove_item(db, user, item_id)


@router.delete("", response_model=CartRead)
def clear_cart(user: CurrentUser, db: DbSession):
    return service.clear_cart(db, user)
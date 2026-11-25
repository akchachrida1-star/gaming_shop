# app/modules/users/router.py
from typing import Annotated

from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm

from app.common.pagination import Page, PageParams
from app.core.dependencies import CurrentAdmin, CurrentUser, DbSession
from app.modules.users import service
from app.modules.users.schemas import (
    Token,
    UserAdminUpdate,
    UserCreate,
    UserRead,
    UserUpdate,
)

auth_router = APIRouter(prefix="/auth", tags=["Auth"])
router = APIRouter(prefix="/users", tags=["Users"])


# ---------------------------------------------------------------- auth


@auth_router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def register(data: UserCreate, db: DbSession):
    return service.create_user(db, data)


@auth_router.post("/login", response_model=Token)
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], db: DbSession):
    """OAuth2 form login. `username` accepts an email OR a username."""
    return service.login(db, form.username, form.password)


# --------------------------------------------------------------- me


@router.get("/me", response_model=UserRead)
def read_me(user: CurrentUser):
    return user


@router.patch("/me", response_model=UserRead)
def update_me(data: UserUpdate, user: CurrentUser, db: DbSession):
    return service.update_user(db, user, data)


# ------------------------------------------------------------- admin


@router.get("", response_model=Page[UserRead])
def list_users(
    admin: CurrentAdmin, db: DbSession, page: Annotated[PageParams, Depends()]
):
    items, total = service.list_users(db, page.skip, page.limit)
    return {"items": items, "total": total, "skip": page.skip, "limit": page.limit}


@router.patch("/{user_id}", response_model=UserRead)
def admin_update_user(user_id: int, data: UserAdminUpdate, admin: CurrentAdmin, db: DbSession):
    return service.admin_update_user(db, admin, user_id, data)
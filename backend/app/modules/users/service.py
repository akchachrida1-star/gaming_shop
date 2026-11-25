# app/modules/users/service.py
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.common.db import commit, count_rows
from app.common.enums import UserRole
from app.core.exceptions import (
    BadRequestError,
    ConflictError,
    ForbiddenError,
    NotFoundError,
    UnauthorizedError,
)
from app.core.security import create_access_token, hash_password, verify_password
from app.modules.users.models import User
from app.modules.users.schemas import Token, UserAdminUpdate, UserCreate, UserUpdate


def get_user(db: Session, user_id: int) -> User:
    user = db.get(User, user_id)
    if user is None:
        raise NotFoundError("User not found")
    return user


def get_user_by_email(db: Session, email: str) -> User | None:
    return db.scalar(select(User).where(func.lower(User.email) == email.lower()))


def get_user_by_username(db: Session, username: str) -> User | None:
    return db.scalar(select(User).where(func.lower(User.username) == username.lower()))


def list_users(db: Session, skip: int = 0, limit: int = 20) -> tuple[list[User], int]:
    stmt = select(User)
    total = count_rows(db, stmt)
    items = db.scalars(stmt.order_by(User.id).offset(skip).limit(limit)).all()
    return list(items), total


def create_user(db: Session, data: UserCreate, role: UserRole = UserRole.CUSTOMER) -> User:
    if get_user_by_email(db, data.email):
        raise ConflictError("Email already registered")
    if get_user_by_username(db, data.username):
        raise ConflictError("Username already taken")

    user = User(
        username=data.username,
        email=data.email.lower(),
        password_hash=hash_password(data.password),
        role=role,
    )
    db.add(user)
    commit(db, "Email or username already in use")
    db.refresh(user)
    return user


def authenticate(db: Session, identifier: str, password: str) -> User:
    """`identifier` is an email or a username (OAuth2 form sends it as `username`)."""
    user = (
        get_user_by_email(db, identifier)
        if "@" in identifier
        else get_user_by_username(db, identifier)
    )
    if user is None or not verify_password(password, user.password_hash):
        raise UnauthorizedError("Incorrect email/username or password")
    if not user.is_active:
        raise ForbiddenError("Inactive account")
    return user


def login(db: Session, identifier: str, password: str) -> Token:
    user = authenticate(db, identifier, password)
    return Token(access_token=create_access_token({"sub": str(user.id)}))


def update_user(db: Session, user: User, data: UserUpdate) -> User:
    changes = data.model_dump(exclude_none=True)

    if "email" in changes:
        email = changes["email"].lower()
        other = get_user_by_email(db, email)
        if other and other.id != user.id:
            raise ConflictError("Email already registered")
        user.email = email

    if "username" in changes:
        other = get_user_by_username(db, changes["username"])
        if other and other.id != user.id:
            raise ConflictError("Username already taken")
        user.username = changes["username"]

    if "password" in changes:
        user.password_hash = hash_password(changes["password"])

    commit(db, "Email or username already in use")
    db.refresh(user)
    return user


def admin_update_user(db: Session, admin: User, user_id: int, data: UserAdminUpdate) -> User:
    user = get_user(db, user_id)
    changes = data.model_dump(exclude_unset=True)

    if user.id == admin.id and (
        changes.get("is_active") is False
        or ("role" in changes and changes["role"] != UserRole.ADMIN)
    ):
        raise BadRequestError("You cannot demote or deactivate your own account")

    if changes.get("role") is not None:
        user.role = changes["role"]
    if changes.get("is_active") is not None:
        user.is_active = changes["is_active"]

    commit(db)
    db.refresh(user)
    return user

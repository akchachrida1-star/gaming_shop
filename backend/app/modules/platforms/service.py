# app/modules/platforms/service.py
from sqlalchemy import exists, func, select
from sqlalchemy.orm import Session

from app.common.db import commit
from app.core.exceptions import ConflictError, NotFoundError
from app.modules.game_details.models import GameDetail
from app.modules.platforms.models import Platform
from app.modules.platforms.schemas import PlatformCreate, PlatformUpdate


def get_platform(db: Session, platform_id: int) -> Platform:
    platform = db.get(Platform, platform_id)
    if platform is None:
        raise NotFoundError("Platform not found")
    return platform


def list_platforms(db: Session) -> list[Platform]:
    return list(db.scalars(select(Platform).order_by(Platform.name)).all())


def _ensure_name_free(db: Session, name: str, exclude_id: int | None = None) -> None:
    stmt = select(Platform.id).where(func.lower(Platform.name) == name.lower())
    if exclude_id is not None:
        stmt = stmt.where(Platform.id != exclude_id)
    if db.scalar(stmt) is not None:
        raise ConflictError(f"Platform '{name}' already exists")


def create_platform(db: Session, data: PlatformCreate) -> Platform:
    _ensure_name_free(db, data.name)
    platform = Platform(**data.model_dump())
    db.add(platform)
    commit(db, "Platform already exists")
    db.refresh(platform)
    return platform


def update_platform(db: Session, platform_id: int, data: PlatformUpdate) -> Platform:
    platform = get_platform(db, platform_id)
    changes = data.model_dump(exclude_unset=True)
    if changes.get("name") is None:
        changes.pop("name", None)
    if "name" in changes:
        _ensure_name_free(db, changes["name"], exclude_id=platform.id)
    for field, value in changes.items():
        setattr(platform, field, value)
    commit(db, "Platform already exists")
    db.refresh(platform)
    return platform


def delete_platform(db: Session, platform_id: int) -> None:
    platform = get_platform(db, platform_id)
    if db.scalar(select(exists().where(GameDetail.platform_id == platform_id))):
        raise ConflictError("Platform is still used by games")
    db.delete(platform)
    commit(db, "Platform is still used by games")

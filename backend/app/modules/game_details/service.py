# app/modules/game_details/service.py
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.common.db import commit
from app.core.exceptions import BadRequestError, ConflictError, NotFoundError
from app.modules.game_details.models import GameDetail
from app.modules.game_details.schemas import GameDetailCreate, GameDetailUpdate
from app.modules.platforms.models import Platform
from app.modules.products.models import Product


def get_game_detail(db: Session, product_id: int) -> GameDetail:
    stmt = (
        select(GameDetail)
        .where(GameDetail.product_id == product_id)
        .options(joinedload(GameDetail.platform))
        .execution_options(populate_existing=True)
    )
    detail = db.scalars(stmt).first()
    if detail is None:
        raise NotFoundError("This product has no game details")
    return detail


def create_game_detail(db: Session, data: GameDetailCreate) -> GameDetail:
    if db.get(Product, data.product_id) is None:
        raise BadRequestError(f"Product {data.product_id} does not exist")
    if db.get(Platform, data.platform_id) is None:
        raise BadRequestError(f"Platform {data.platform_id} does not exist")
    if db.scalar(select(GameDetail.id).where(GameDetail.product_id == data.product_id)):
        raise ConflictError("This product already has game details")

    db.add(GameDetail(**data.model_dump()))
    commit(db, "This product already has game details")
    return get_game_detail(db, data.product_id)


def update_game_detail(db: Session, product_id: int, data: GameDetailUpdate) -> GameDetail:
    detail = get_game_detail(db, product_id)
    changes = data.model_dump(exclude_unset=True)

    for field in ("platform_id", "edition"):  # NOT NULL columns
        if field in changes and changes[field] is None:
            raise BadRequestError(f"'{field}' cannot be null")
    if "platform_id" in changes and db.get(Platform, changes["platform_id"]) is None:
        raise BadRequestError(f"Platform {changes['platform_id']} does not exist")

    for field, value in changes.items():
        setattr(detail, field, value)
    commit(db)
    return get_game_detail(db, product_id)


def delete_game_detail(db: Session, product_id: int) -> None:
    detail = get_game_detail(db, product_id)
    db.delete(detail)
    commit(db)

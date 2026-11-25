# app/modules/game_details/router.py
from fastapi import APIRouter, Depends, Response, status

from app.core.dependencies import DbSession, get_current_admin
from app.modules.game_details import service
from app.modules.game_details.schemas import (
    GameDetailCreate,
    GameDetailRead,
    GameDetailUpdate,
)

router = APIRouter(prefix="/game-details", tags=["Game details"])
admin_only = [Depends(get_current_admin)]


@router.get("/{product_id}", response_model=GameDetailRead)
def get_game_detail(product_id: int, db: DbSession):
    """Game info (platform, genre, publisher...) of a game product."""
    return service.get_game_detail(db, product_id)


@router.post(
    "",
    response_model=GameDetailRead,
    status_code=status.HTTP_201_CREATED,
    dependencies=admin_only,
)
def create_game_detail(data: GameDetailCreate, db: DbSession):
    return service.create_game_detail(db, data)


@router.patch("/{product_id}", response_model=GameDetailRead, dependencies=admin_only)
def update_game_detail(product_id: int, data: GameDetailUpdate, db: DbSession):
    return service.update_game_detail(db, product_id, data)


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=admin_only)
def delete_game_detail(product_id: int, db: DbSession):
    service.delete_game_detail(db, product_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
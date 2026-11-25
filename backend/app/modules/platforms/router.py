# app/modules/platforms/router.py
from fastapi import APIRouter, Depends, Response, status

from app.core.dependencies import DbSession, get_current_admin
from app.modules.platforms import service
from app.modules.platforms.schemas import PlatformCreate, PlatformRead, PlatformUpdate

router = APIRouter(prefix="/platforms", tags=["Platforms"])
admin_only = [Depends(get_current_admin)]


@router.get("", response_model=list[PlatformRead])
def list_platforms(db: DbSession):
    return service.list_platforms(db)


@router.get("/{platform_id}", response_model=PlatformRead)
def get_platform(platform_id: int, db: DbSession):
    return service.get_platform(db, platform_id)


@router.post(
    "", response_model=PlatformRead, status_code=status.HTTP_201_CREATED, dependencies=admin_only
)
def create_platform(data: PlatformCreate, db: DbSession):
    return service.create_platform(db, data)


@router.patch("/{platform_id}", response_model=PlatformRead, dependencies=admin_only)
def update_platform(platform_id: int, data: PlatformUpdate, db: DbSession):
    return service.update_platform(db, platform_id, data)


@router.delete("/{platform_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=admin_only)
def delete_platform(platform_id: int, db: DbSession):
    service.delete_platform(db, platform_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
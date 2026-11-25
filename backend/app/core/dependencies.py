# app/core/dependencies.py
from typing import Annotated, Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.common.enums import UserRole
from app.core.config import settings
from app.database.connection import get_db
from app.modules.users.models import User

# Must match the path of your login route (used by Swagger's "Authorize" button)
TOKEN_URL = "/auth/login"

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=TOKEN_URL)
# Same scheme, but a missing token is allowed -> used by endpoints open to guests
oauth2_scheme_optional = OAuth2PasswordBearer(tokenUrl=TOKEN_URL, auto_error=False)

DbSession = Annotated[Session, Depends(get_db)]


def _user_from_token(token: str, db: Session) -> Optional[User]:
    """Decode the JWT and load the user. Returns None if anything is wrong."""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id = int(payload.get("sub"))
    except (JWTError, TypeError, ValueError):
        return None
    return db.get(User, user_id)


def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)], db: DbSession
) -> User:
    """Registered users only. 401 if token is missing/invalid, 403 if disabled."""
    user = _user_from_token(token, db)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Inactive account")
    return user


def get_current_admin(user: Annotated[User, Depends(get_current_user)]) -> User:
    if user.role != UserRole.ADMIN:
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return user


def get_optional_user(
    token: Annotated[Optional[str], Depends(oauth2_scheme_optional)], db: DbSession
) -> Optional[User]:
    """Logged-in user if a valid token is sent, otherwise None (guest)."""
    if not token:
        return None
    user = _user_from_token(token, db)
    return user if user and user.is_active else None


CurrentUser = Annotated[User, Depends(get_current_user)]
CurrentAdmin = Annotated[User, Depends(get_current_admin)]
OptionalUser = Annotated[Optional[User], Depends(get_optional_user)]

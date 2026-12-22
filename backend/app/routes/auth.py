from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

from backend.app.security import (
    ADMIN_USERNAME,
    verify_admin_password,
    create_access_token,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


class LoginRequest(BaseModel):
    username: str
    password: str


@router.post("/login")
def admin_login(credentials: LoginRequest):

    if (
        credentials.username != ADMIN_USERNAME
        or not verify_admin_password(credentials.password)
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Identifiants incorrects"
        )

    token = create_access_token(credentials.username)

    return {
        "access_token": token,
        "token_type": "bearer",
        "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60
    }

"""Security utilities for password hashing and JWT handling."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import get_settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
settings = get_settings()


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash."""
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    """Hash a password for storage."""
    return pwd_context.hash(password, rounds=settings.security.password_salt_rounds)


def create_access_token(subject: str | Any, expires_minutes: int | None = None) -> str:
    """Create a JWT access token."""
    expire_delta = timedelta(minutes=expires_minutes or settings.security.access_token_expire_minutes)
    return _create_token(subject=subject, expire_delta=expire_delta)


def create_refresh_token(subject: str | Any, expires_minutes: int | None = None) -> str:
    """Create a JWT refresh token."""
    expire_delta = timedelta(minutes=expires_minutes or settings.security.refresh_token_expire_minutes)
    return _create_token(subject=subject, expire_delta=expire_delta, token_type="refresh")


def _create_token(*, subject: str | Any, expire_delta: timedelta, token_type: str = "access") -> str:
    if isinstance(subject, int):
        subject = str(subject)
    expire = datetime.now(timezone.utc) + expire_delta
    to_encode = {"exp": expire, "sub": str(subject), "type": token_type}
    encoded_jwt = jwt.encode(to_encode, settings.security.jwt_secret_key, algorithm=settings.security.jwt_algorithm)
    return encoded_jwt


def decode_token(token: str) -> dict[str, Any]:
    """Decode a JWT token and return payload."""
    try:
        payload = jwt.decode(token, settings.security.jwt_secret_key, algorithms=[settings.security.jwt_algorithm])
        return payload
    except JWTError as exc:  # pragma: no cover - handled at caller
        raise ValueError("Could not validate credentials") from exc

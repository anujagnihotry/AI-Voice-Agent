"""CRUD helpers for users."""

from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User


async def get_by_email(session: AsyncSession, *, email: str) -> Optional[User]:
    """Return user by email."""
    result = await session.execute(select(User).where(User.email == email.lower()))
    return result.scalar_one_or_none()


async def create(
    session: AsyncSession,
    *,
    email: str,
    hashed_password: str,
    full_name: str | None = None,
) -> User:
    """Create a new user record."""
    user = User(email=email.lower(), hashed_password=hashed_password, full_name=full_name)
    session.add(user)
    await session.flush()
    await session.refresh(user)
    return user

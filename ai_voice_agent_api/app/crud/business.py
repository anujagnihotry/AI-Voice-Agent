"""CRUD helpers for business records."""

from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.business import Business
from app.schemas.business import BusinessCreate, BusinessUpdate


async def get_by_user_id(session: AsyncSession, *, user_id: int) -> Optional[Business]:
    """Fetch the business profile belonging to a user."""
    result = await session.execute(select(Business).where(Business.user_id == user_id))
    return result.scalar_one_or_none()


async def upsert(
    session: AsyncSession,
    *,
    user_id: int,
    payload: BusinessCreate | BusinessUpdate,
) -> Business:
    """Create or update a business profile for the given user."""
    business = await get_by_user_id(session, user_id=user_id)

    data = payload.model_dump(exclude_unset=True)

    if business:
        for field, value in data.items():
            setattr(business, field, value)
    else:
        business = Business(user_id=user_id, **data)
        session.add(business)

    await session.flush()
    await session.refresh(business)
    return business

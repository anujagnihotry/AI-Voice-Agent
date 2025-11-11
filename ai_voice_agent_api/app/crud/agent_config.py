"""CRUD helpers for agent configuration."""

from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.agent_config import AgentConfig
from app.schemas.agent_config import AgentConfigCreate, AgentConfigUpdate


async def get_by_user_id(session: AsyncSession, *, user_id: int) -> Optional[AgentConfig]:
    """Return agent configuration for a user."""
    result = await session.execute(select(AgentConfig).where(AgentConfig.user_id == user_id))
    return result.scalar_one_or_none()


async def get_by_phone_number(session: AsyncSession, *, phone_number: str) -> Optional[AgentConfig]:
    """Return agent configuration by assigned phone number."""
    normalized = phone_number.strip()
    result = await session.execute(
        select(AgentConfig).where(AgentConfig.assigned_phone_number == normalized)
    )
    return result.scalar_one_or_none()


async def upsert(
    session: AsyncSession,
    *,
    user_id: int,
    payload: AgentConfigCreate | AgentConfigUpdate,
) -> AgentConfig:
    """Create or update agent configuration for the user."""
    config = await get_by_user_id(session, user_id=user_id)
    data = payload.model_dump(exclude_unset=True)

    if config:
        for field, value in data.items():
            setattr(config, field, value)
    else:
        config = AgentConfig(user_id=user_id, **data)
        session.add(config)

    await session.flush()
    await session.refresh(config)
    return config

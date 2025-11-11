"""Agent configuration routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db_session
from app.core.config import get_settings
from app.crud import agent_config as agent_config_crud
from app.models.user import User
from app.schemas.agent_config import (
    AgentConfigCreate,
    AgentConfigRead,
    AgentConfigUpdate,
    VoiceOption,
    VoicePreviewRequest,
    VoicePreviewResponse,
)
from app.services.elevenlabs import encode_audio_base64, generate_preview_audio, list_voices

router = APIRouter(prefix="/agent", tags=["agent"])


@router.get("/config", response_model=AgentConfigRead | None)
async def get_agent_config(
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_db_session),
) -> AgentConfigRead | None:
    """Return the agent configuration for the authenticated user."""
    config = await agent_config_crud.get_by_user_id(session, user_id=current_user.id)
    if not config:
        return None
    return AgentConfigRead.model_validate(config)


@router.post("/config", response_model=AgentConfigRead, status_code=status.HTTP_201_CREATED)
async def create_agent_config(
    payload: AgentConfigCreate,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_db_session),
) -> AgentConfigRead:
    """Create or replace the agent configuration."""
    config = await agent_config_crud.upsert(session, user_id=current_user.id, payload=payload)
    await session.commit()
    return AgentConfigRead.model_validate(config)


@router.patch("/config", response_model=AgentConfigRead)
async def update_agent_config(
    payload: AgentConfigUpdate,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_db_session),
) -> AgentConfigRead:
    """Update agent configuration."""
    if not payload.model_dump(exclude_unset=True):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No fields provided for update.")

    config = await agent_config_crud.upsert(session, user_id=current_user.id, payload=payload)
    await session.commit()
    return AgentConfigRead.model_validate(config)


@router.get("/voices", response_model=list[VoiceOption])
async def get_voice_options(
    current_user: User = Depends(get_current_user),  # noqa: ARG001 - ensures auth
) -> list[VoiceOption]:
    """Return available ElevenLabs voices or fallback options."""
    settings = get_settings()
    voices = await list_voices(settings.elevenlabs.api_key or None)
    return [VoiceOption(voice_id=voice.voice_id, name=voice.name, category=voice.category, preview_url=voice.preview_url) for voice in voices]


@router.post("/preview", response_model=VoicePreviewResponse)
async def preview_voice_sample(
    payload: VoicePreviewRequest,
    current_user: User = Depends(get_current_user),  # noqa: ARG001
) -> VoicePreviewResponse:
    """Generate a short ElevenLabs preview clip based on the agent configuration."""
    try:
        content_type, audio_bytes = await generate_preview_audio(payload.voice_id, payload.text)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)) from exc

    return VoicePreviewResponse(content_type=content_type, audio_base64=encode_audio_base64(audio_bytes))

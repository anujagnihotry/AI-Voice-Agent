"""Twilio integration routes."""

from __future__ import annotations

import logging
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import PlainTextResponse
from sqlalchemy.ext.asyncio import AsyncSession
from twilio.twiml.voice_response import VoiceResponse

from app.api.deps import get_current_user, get_db_session
from app.core.config import get_settings
from app.crud import agent_config as agent_config_crud
from app.models.user import User
from app.schemas.agent_config import AgentConfigUpdate
from app.schemas.twilio import (
    PhoneNumberOption,
    PhoneProvisionRequest,
    PhoneProvisionResponse,
    PhoneSearchRequest,
    WebhookAck,
)
from app.services.twilio_client import purchase_number, search_available_numbers

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/twilio", tags=["telephony"])


def _ensure_twilio_configured() -> None:
    settings = get_settings()
    if not settings.twilio.account_sid or not settings.twilio.auth_token:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Twilio credentials not configured.")


@router.post("/search", response_model=list[PhoneNumberOption])
async def search_numbers(
    payload: PhoneSearchRequest,
    current_user: User = Depends(get_current_user),  # noqa: ARG001 - ensures authentication
) -> list[PhoneNumberOption]:
    """Search for available numbers in a region."""
    _ensure_twilio_configured()
    numbers = await search_available_numbers(
        country_code=payload.country_code,
        area_code=payload.area_code,
        contains=payload.contains,
        limit=payload.limit,
    )
    return [
        PhoneNumberOption(
            phone_number=entry.phone_number,
            friendly_name=entry.friendly_name,
            locality=entry.locality,
            region=entry.region,
        )
        for entry in numbers
    ]


@router.post("/provision", response_model=PhoneProvisionResponse)
async def provision_number(
    payload: PhoneProvisionRequest,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_db_session),
) -> PhoneProvisionResponse:
    """Purchase and configure a Twilio number for the authenticated user."""
    _ensure_twilio_configured()
    settings = get_settings()

    voice_url = payload.voice_webhook_url or settings.twilio.voice_webhook_url or "http://localhost:8000/api/twilio/voice-webhook"
    status_callback = payload.status_callback_url or settings.twilio.status_callback_url

    chosen_number = payload.phone_number
    friendly_name = None
    if not chosen_number:
        available = await search_available_numbers(
            country_code=payload.country_code or settings.twilio.base_country,
            area_code=payload.area_code,
            limit=1,
        )
        if not available:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No available numbers found.")
        chosen = available[0]
        chosen_number = chosen.phone_number
        friendly_name = chosen.friendly_name

    purchased = await purchase_number(
        phone_number=chosen_number,
        voice_url=voice_url,
        status_callback_url=status_callback,
    )

    await agent_config_crud.upsert(
        session,
        user_id=current_user.id,
        payload=AgentConfigUpdate(
            assigned_phone_number=purchased.phone_number,
            assigned_phone_sid=purchased.sid,
            assigned_phone_friendly_name=purchased.friendly_name or friendly_name,
        ),
    )
    await session.commit()

    return PhoneProvisionResponse(
        sid=purchased.sid,
        phone_number=purchased.phone_number,
        friendly_name=purchased.friendly_name or friendly_name,
    )


@router.get("/number", response_model=PhoneProvisionResponse | None)
async def get_assigned_number(
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_db_session),
) -> PhoneProvisionResponse | None:
    """Return the user's currently assigned Twilio phone number."""
    config = await agent_config_crud.get_by_user_id(session, user_id=current_user.id)
    if not config or not config.assigned_phone_number or not config.assigned_phone_sid:
        return None
    return PhoneProvisionResponse(
        sid=config.assigned_phone_sid,
        phone_number=config.assigned_phone_number,
        friendly_name=config.assigned_phone_friendly_name,
    )


@router.post(
    "/voice-webhook",
    include_in_schema=False,
    response_class=PlainTextResponse,
)
async def voice_webhook(
    request: Request,
    session: AsyncSession = Depends(get_db_session),
) -> PlainTextResponse:
    """Handle inbound Twilio call webhook with a simple greeting."""
    form = await request.form()
    called_number = form.get("To") or form.get("Called") or ""

    config = None
    if called_number:
        config = await agent_config_crud.get_by_phone_number(session, phone_number=called_number)

    greeting = config.greeting_message if config and config.greeting_message else "Thanks for calling. An AI assistant will be with you shortly."
    response = VoiceResponse()
    response.say(greeting, voice="Polly.Joanna")
    response.pause(length=1)
    response.say("Please hold while we connect you to the virtual assistant.")

    return PlainTextResponse(str(response), media_type="application/xml")


@router.post(
    "/status-callback",
    include_in_schema=False,
    response_model=WebhookAck,
)
async def status_callback(request: Request) -> WebhookAck:
    """Receive status callbacks from Twilio for logging purposes."""
    data = dict(await request.form())
    logger.info("Twilio status update received: %s", data)
    return WebhookAck(message="received", details=data)

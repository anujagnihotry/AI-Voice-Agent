"""Realtime call handling WebSocket endpoints."""

from __future__ import annotations

import base64
import json
import logging

from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db_session
from app.services.realtime.llm import DummyConversationModel
from app.services.realtime.session import RealtimeCallSession, create_call_record
from app.services.realtime.stt import DummySpeechToTextProvider
from app.services.realtime.tts import DummyTextToSpeechProvider

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/stream", tags=["realtime"])


@router.websocket("/calls/{call_sid}")
async def call_stream(
    websocket: WebSocket,
    call_sid: str,
    db_session: AsyncSession = Depends(get_db_session),
) -> None:
    """Accept Twilio media stream events and route them through the placeholder pipeline."""
    await websocket.accept()
    logger.info("Realtime stream connected for call %s", call_sid)

    call_session: RealtimeCallSession | None = None

    try:
        while True:
            message = await websocket.receive_text()
            payload = json.loads(message)
            event = payload.get("event")

            if event == "start":
                start_data = payload.get("start", {})
                metadata = start_data.get("custom_parameters", {})
                user_id = int(metadata.get("user_id", 0)) if metadata.get("user_id") else 0
                business_id = int(metadata.get("business_id", 0)) if metadata.get("business_id") else None
                call_record = await create_call_record(
                    db_session=db_session,
                    user_id=user_id,
                    business_id=business_id,
                    incoming_payload=start_data,
                )
                stt = DummySpeechToTextProvider()
                llm = DummyConversationModel()
                tts = DummyTextToSpeechProvider()
                call_session = RealtimeCallSession(
                    db_session=db_session,
                    call=call_record,
                    stt_provider=stt,
                    llm=llm,
                    tts=tts,
                )
                logger.info("Started realtime session for call id=%s", call_record.id)

            elif event == "media" and call_session:
                media_payload = payload.get("media", {})
                if chunk_b64 := media_payload.get("payload"):
                    audio = base64.b64decode(chunk_b64)
                    transcript_chunk = await call_session.handle_audio_frame(audio)
                    if transcript_chunk.is_final:
                        reply_audio = await call_session.generate_agent_reply()
                        if reply_audio.audio:
                            await websocket.send_text(
                                json.dumps(
                                    {
                                        "event": "media",
                                        "media": {
                                            "payload": base64.b64encode(reply_audio.audio).decode("ascii"),
                                            "content_type": reply_audio.content_type,
                                        },
                                    }
                                )
                            )

            elif event == "stop" and call_session:
                await call_session.finalize()
                logger.info("Realtime session completed for call %s", call_sid)

    except WebSocketDisconnect:
        logger.info("Realtime stream disconnected for call %s", call_sid)
        if call_session:
            await call_session.finalize()
    except Exception as exc:  # pragma: no cover - safeguard
        logger.exception("Realtime stream error: %s", exc)
        if call_session:
            await call_session.finalize()
        await websocket.close()

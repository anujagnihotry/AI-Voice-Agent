"""Realtime call session orchestration scaffolding."""

from __future__ import annotations

import datetime as dt
from dataclasses import dataclass, field
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.call import Call, CallTranscript, CallTurn
from app.services.realtime.llm import AgentTurn, ConversationModel
from app.services.realtime.stt import SpeechToTextProvider, TranscriptChunk
from app.services.realtime.tts import SynthesizedAudio, TextToSpeechProvider


@dataclass(slots=True)
class ConversationState:
    call: Call
    transcript: list[AgentTurn] = field(default_factory=list)
    latest_transcript_chunk: TranscriptChunk | None = None


class RealtimeCallSession:
    """Coordinates transcription, LLM responses, and TTS output for a live call."""

    def __init__(
        self,
        *,
        db_session: AsyncSession,
        call: Call,
        stt_provider: SpeechToTextProvider,
        llm: ConversationModel,
        tts: TextToSpeechProvider,
    ) -> None:
        self._db_session = db_session
        self._state = ConversationState(call=call)
        self._stt = stt_provider
        self._llm = llm
        self._tts = tts

    async def handle_audio_frame(self, audio: bytes) -> TranscriptChunk:
        """Process caller audio and update transcript state."""
        chunk = await self._stt.process_audio_chunk(audio)
        self._state.latest_transcript_chunk = chunk
        if chunk.is_final:
            self._append_turn(speaker="caller", content=chunk.text)
        return chunk

    async def generate_agent_reply(self) -> SynthesizedAudio:
        """Generate the agent's spoken reply based on the current transcript context."""
        context = {
            "call_id": str(self._state.call.id),
            "business_id": str(self._state.call.business_id) if self._state.call.business_id else "",
        }
        agent_turn = await self._llm.generate_reply(transcript=self._state.transcript, context=context)
        self._append_turn(speaker="agent", content=agent_turn.text)
        return await self._tts.synthesize(text=agent_turn.text)

    async def finalize(self) -> None:
        """Persist transcript records and close out the call."""
        final_chunk = await self._stt.finalize()
        if final_chunk and final_chunk.text:
            self._append_turn(speaker="caller", content=final_chunk.text)

        # Persist transcript text
        combined_transcript = "\n".join(turn.text for turn in self._state.transcript)
        call_transcript = await self._get_or_create_transcript()
        call_transcript.content = combined_transcript
        call_transcript.ai_summary = call_transcript.ai_summary or ""

        self._state.call.ended_at = dt.datetime.utcnow()
        await self._db_session.commit()

    async def _get_or_create_transcript(self) -> CallTranscript:
        if self._state.call.transcript:
            return self._state.call.transcript
        transcript = CallTranscript(call_id=self._state.call.id, content="")
        self._db_session.add(transcript)
        await self._db_session.flush()
        await self._db_session.refresh(transcript)
        return transcript

    def _append_turn(self, *, speaker: str, content: str) -> None:
        """Record a conversational turn both in memory and in the database session."""
        turn = CallTurn(call_id=self._state.call.id, speaker=speaker, content=content, timestamp=dt.datetime.utcnow())
        self._db_session.add(turn)
        self._state.transcript.append(AgentTurn(text=f"{speaker}: {content}", metadata={"speaker": speaker}))


async def create_call_record(
    *,
    db_session: AsyncSession,
    user_id: int,
    business_id: int | None,
    incoming_payload: dict[str, Any],
) -> Call:
    """Create a Call record for a new realtime session."""
    call = Call(
        user_id=user_id,
        business_id=business_id,
        call_status="in-progress",
        call_direction=incoming_payload.get("Direction"),
        caller_number=incoming_payload.get("From"),
        twilio_call_sid=incoming_payload.get("CallSid"),
        started_at=dt.datetime.utcnow(),
        metadata=incoming_payload,
    )
    db_session.add(call)
    await db_session.flush()
    await db_session.refresh(call)
    return call

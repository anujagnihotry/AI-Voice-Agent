"""Speech-to-text provider abstraction."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol


@dataclass(slots=True)
class TranscriptChunk:
    text: str
    is_final: bool = False


class SpeechToTextProvider(Protocol):
    """Protocol for streaming speech-to-text providers."""

    async def process_audio_chunk(self, audio: bytes) -> TranscriptChunk:
        """Process a chunk of audio data and return transcript text."""

    async def finalize(self) -> TranscriptChunk | None:
        """Finalize the transcription stream."""


class DummySpeechToTextProvider:
    """Stub implementation to be replaced with a real STT service."""

    async def process_audio_chunk(self, audio: bytes) -> TranscriptChunk:  # pragma: no cover - placeholder
        del audio
        return TranscriptChunk(text="[transcript unavailable]", is_final=False)

    async def finalize(self) -> TranscriptChunk | None:  # pragma: no cover - placeholder
        return None

"""Text-to-speech provider scaffolding."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol


@dataclass(slots=True)
class SynthesizedAudio:
    audio: bytes
    content_type: str = "audio/mpeg"


class TextToSpeechProvider(Protocol):
    """Protocol for converting assistant text into audio."""

    async def synthesize(self, *, text: str, voice_id: str | None = None) -> SynthesizedAudio:
        """Generate playable audio for the supplied text."""


class DummyTextToSpeechProvider:
    """Placeholder implementation that emits no audio."""

    async def synthesize(  # pragma: no cover - placeholder
        self,
        *,
        text: str,
        voice_id: str | None = None,
    ) -> SynthesizedAudio:
        del text, voice_id
        return SynthesizedAudio(audio=b"")

"""Utilities for interacting with ElevenLabs API."""

from __future__ import annotations

import base64
from dataclasses import dataclass
from typing import Any

import httpx

from app.core.config import get_settings

ELEVENLABS_BASE_URL = "https://api.elevenlabs.io/v1"


@dataclass(slots=True)
class Voice:
    voice_id: str
    name: str
    category: str | None = None
    preview_url: str | None = None


_FALLBACK_VOICES = [
    Voice(voice_id="21m00Tcm4TlvDq8ikWAM", name="Rachel", category="General"),
    Voice(voice_id="JBFqnCBsd6RMkjVDRZzb", name="Antoni", category="General"),
    Voice(voice_id="EXAVITQu4vr4xnSDxMaL", name="Bella", category="General"),
]


async def list_voices(api_key: str | None) -> list[Voice]:
    """Return available voice options from ElevenLabs or fallback list."""
    if not api_key:
        return _FALLBACK_VOICES

    headers = {"xi-api-key": api_key}

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(f"{ELEVENLABS_BASE_URL}/voices", headers=headers)
            response.raise_for_status()
    except httpx.HTTPError:
        return _FALLBACK_VOICES

    payload = response.json()
    voices: list[Voice] = []
    for item in payload.get("voices", []):
        voices.append(
            Voice(
                voice_id=item.get("voice_id"),
                name=item.get("name"),
                category=item.get("category"),
                preview_url=item.get("preview_url"),
            )
        )
    return voices or _FALLBACK_VOICES


async def generate_preview_audio(voice_id: str, text: str) -> tuple[str, bytes]:
    """Generate a speech preview for the given text using ElevenLabs."""
    settings = get_settings()
    api_key = settings.elevenlabs.api_key
    if not api_key:
        raise ValueError("ElevenLabs API key is not configured.")

    headers = {
        "xi-api-key": api_key,
        "Accept": "audio/mpeg",
        "Content-Type": "application/json",
    }
    payload: dict[str, Any] = {
        "text": text,
        "model_id": "eleven_monolingual_v1",
    }

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.post(
                f"{ELEVENLABS_BASE_URL}/text-to-speech/{voice_id}",
                headers=headers,
                json=payload,
            )
            response.raise_for_status()
    except httpx.HTTPStatusError as exc:
        raise ValueError(f"ElevenLabs request failed: {exc.response.text}") from exc
    except httpx.HTTPError as exc:
        raise ValueError(f"ElevenLabs request failed: {exc!r}") from exc

    return response.headers.get("Content-Type", "audio/mpeg"), response.content


def encode_audio_base64(audio_bytes: bytes) -> str:
    """Return base64 representation of audio bytes."""
    return base64.b64encode(audio_bytes).decode("ascii")

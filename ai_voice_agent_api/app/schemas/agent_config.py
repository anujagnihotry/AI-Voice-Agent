"""Agent configuration schemas."""

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class AgentConfigBase(BaseModel):
    preferred_voice_id: str | None = Field(default=None, examples=["21m00Tcm4TlvDq8ikWAM"])
    preferred_voice_name: str | None = Field(default=None, examples=["Rachel"])
    voice_tone: str | None = Field(default=None, examples=["Friendly"])
    greeting_message: str | None = Field(default=None, examples=["Hello! Thanks for calling Blossom Skin Spa."])
    knowledge_base: str | None = Field(default=None, description="Rich text describing the business.")
    scripted_prompts: list[str] | None = Field(default=None, description="Sample questions/answers or FAQs.")
    fallback_message: str | None = Field(default=None, examples=["Let me take a message and we'll get back to you shortly."])
    metadata: dict[str, Any] | None = Field(default=None, description="Additional agent configuration metadata.")


class AgentConfigCreate(AgentConfigBase):
    pass


class AgentConfigUpdate(BaseModel):
    preferred_voice_id: str | None = None
    preferred_voice_name: str | None = None
    voice_tone: str | None = None
    greeting_message: str | None = None
    knowledge_base: str | None = None
    scripted_prompts: list[str] | None = None
    fallback_message: str | None = None
    metadata: dict[str, Any] | None = None
    assigned_phone_number: str | None = None
    assigned_phone_sid: str | None = None
    assigned_phone_friendly_name: str | None = None


class AgentConfigRead(AgentConfigBase):
    id: int
    created_at: datetime
    updated_at: datetime
    assigned_phone_number: str | None = None
    assigned_phone_sid: str | None = None
    assigned_phone_friendly_name: str | None = None

    class Config:
        from_attributes = True


class VoiceOption(BaseModel):
    voice_id: str
    name: str
    category: str | None = None
    preview_url: str | None = None


class VoicePreviewRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=400, description="Text to convert to speech.")
    voice_id: str = Field(..., description="ElevenLabs voice identifier.")


class VoicePreviewResponse(BaseModel):
    content_type: str = "audio/mpeg"
    audio_base64: str = Field(..., description="Base64-encoded audio content.")

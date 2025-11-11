"""Twilio-related schemas."""

from typing import Any

from pydantic import BaseModel, Field


class PhoneSearchRequest(BaseModel):
    country_code: str = Field(default="US", description="ISO country code to search in.")
    area_code: str | None = Field(default=None, description="Preferred area code.")
    contains: str | None = Field(default=None, description="Filter numbers containing this pattern.")
    limit: int = Field(default=5, ge=1, le=20, description="Maximum numbers to return.")


class PhoneNumberOption(BaseModel):
    phone_number: str
    friendly_name: str | None = None
    locality: str | None = None
    region: str | None = None


class PhoneProvisionRequest(BaseModel):
    country_code: str = Field(default="US")
    area_code: str | None = None
    phone_number: str | None = Field(
        default=None, description="Optional explicit phone number to purchase if already selected."
    )
    voice_webhook_url: str | None = Field(default=None)
    status_callback_url: str | None = Field(default=None)


class PhoneProvisionResponse(BaseModel):
    sid: str
    phone_number: str
    friendly_name: str | None = None


class WebhookAck(BaseModel):
    message: str
    details: dict[str, Any] | None = None

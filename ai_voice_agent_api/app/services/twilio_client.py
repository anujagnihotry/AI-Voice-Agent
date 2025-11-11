"""Helper functions for interacting with Twilio."""

from __future__ import annotations

import asyncio
from dataclasses import dataclass
from typing import Any

from twilio.base.exceptions import TwilioRestException
from twilio.rest import Client

from app.core.config import get_settings


@dataclass(slots=True)
class AvailableNumber:
    phone_number: str
    friendly_name: str | None = None
    locality: str | None = None
    region: str | None = None


@dataclass(slots=True)
class PurchasedNumber:
    sid: str
    phone_number: str
    friendly_name: str | None = None


def _get_client() -> Client:
    settings = get_settings()
    if not settings.twilio.account_sid or not settings.twilio.auth_token:
        raise ValueError("Twilio credentials are not configured.")
    return Client(settings.twilio.account_sid, settings.twilio.auth_token)


async def search_available_numbers(
    *,
    country_code: str,
    area_code: str | None = None,
    contains: str | None = None,
    limit: int = 3,
) -> list[AvailableNumber]:
    """Search for available Twilio local numbers."""

    def _search() -> list[AvailableNumber]:
        client = _get_client()
        kwargs: dict[str, Any] = {"limit": limit}
        if area_code:
            kwargs["area_code"] = area_code
        if contains:
            kwargs["contains"] = contains

        available = client.available_phone_numbers(country_code).local.list(**kwargs)
        results: list[AvailableNumber] = []
        for item in available:
            results.append(
                AvailableNumber(
                    phone_number=item.phone_number,
                    friendly_name=getattr(item, "friendly_name", None),
                    locality=getattr(item, "locality", None),
                    region=getattr(item, "region", None),
                )
            )
        return results

    return await asyncio.to_thread(_search)


async def purchase_number(
    *,
    phone_number: str,
    voice_url: str,
    status_callback_url: str | None = None,
) -> PurchasedNumber:
    """Purchase a Twilio number and configure voice webhook URLs."""

    def _purchase() -> PurchasedNumber:
        client = _get_client()
        kwargs: dict[str, Any] = {
            "phone_number": phone_number,
            "voice_url": voice_url,
        }
        if status_callback_url:
            kwargs["status_callback"] = status_callback_url

        try:
            incoming = client.incoming_phone_numbers.create(**kwargs)
        except TwilioRestException as exc:  # pragma: no cover - external dependency
            raise ValueError(f"Failed to purchase number: {exc.msg}") from exc

        return PurchasedNumber(
            sid=incoming.sid,
            phone_number=incoming.phone_number,
            friendly_name=getattr(incoming, "friendly_name", None),
        )

    return await asyncio.to_thread(_purchase)


async def update_number_webhooks(
    *,
    phone_sid: str,
    voice_url: str,
    status_callback_url: str | None = None,
) -> None:
    """Update voice webhooks for an existing Twilio number."""

    def _update() -> None:
        client = _get_client()
        kwargs: dict[str, Any] = {"voice_url": voice_url}
        if status_callback_url:
            kwargs["status_callback"] = status_callback_url
        try:
            client.incoming_phone_numbers(phone_sid).update(**kwargs)
        except TwilioRestException as exc:  # pragma: no cover
            raise ValueError(f"Failed to update number: {exc.msg}") from exc

    await asyncio.to_thread(_update)

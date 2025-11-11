"""Schemas for dashboard/statistics endpoints."""

from datetime import datetime

from pydantic import BaseModel


class StatsOverview(BaseModel):
    total_calls: int
    total_minutes: float
    estimated_cost: float
    assigned_phone_number: str | None = None


class CallListItem(BaseModel):
    id: int
    caller_number: str | None
    call_status: str | None
    started_at: datetime | None
    duration_seconds: int | None
    transcript_preview: str | None = None


class CallDetail(BaseModel):
    id: int
    caller_number: str | None
    call_status: str | None
    started_at: datetime | None
    ended_at: datetime | None
    duration_seconds: int | None
    estimated_cost_usd: float | None
    transcript: str | None
    turns: list[dict[str, str]]

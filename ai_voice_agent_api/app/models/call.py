"""Call models for tracking conversations."""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, JSON, Numeric, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base


class Call(Base):
    """Represents a phone call handled by the agent."""

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("user.id", ondelete="CASCADE"), nullable=False, index=True)
    business_id: Mapped[int | None] = mapped_column(ForeignKey("business.id", ondelete="SET NULL"), index=True)

    twilio_call_sid: Mapped[str | None] = mapped_column(String(64), unique=True, index=True)
    twilio_phone_number: Mapped[str | None] = mapped_column(String(32))
    assigned_phone_number_sid: Mapped[str | None] = mapped_column(String(64))

    caller_number: Mapped[str | None] = mapped_column(String(32))
    caller_name: Mapped[str | None] = mapped_column(String(255))
    call_status: Mapped[str | None] = mapped_column(String(64))
    call_direction: Mapped[str | None] = mapped_column(String(32))

    duration_seconds: Mapped[int | None] = mapped_column(Integer)
    billed_duration_seconds: Mapped[int | None] = mapped_column(Integer)

    estimated_cost_usd: Mapped[float | None] = mapped_column(Numeric(10, 4))

    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    ended_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    outcome_summary: Mapped[str | None] = mapped_column(Text)
    appointment_summary: Mapped[str | None] = mapped_column(Text)
    metadata: Mapped[dict | None] = mapped_column(JSON)

    owner: Mapped["app.models.user.User"] = relationship(back_populates="calls")
    business: Mapped["app.models.business.Business"] = relationship()
    transcript: Mapped["CallTranscript"] = relationship(
        back_populates="call", uselist=False, cascade="all, delete-orphan"
    )
    turns: Mapped[list["CallTurn"]] = relationship(back_populates="call", cascade="all, delete-orphan")


class CallTranscript(Base):
    """Stores full transcript of a call."""

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    call_id: Mapped[int] = mapped_column(ForeignKey("call.id", ondelete="CASCADE"), unique=True, nullable=False)
    content: Mapped[str | None] = mapped_column(Text)
    ai_summary: Mapped[str | None] = mapped_column(Text)

    call: Mapped["Call"] = relationship(back_populates="transcript")


class CallTurn(Base):
    """Individual conversational turns within a call."""

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    call_id: Mapped[int] = mapped_column(ForeignKey("call.id", ondelete="CASCADE"), nullable=False, index=True)
    speaker: Mapped[str] = mapped_column(String(32))  # "agent" or "caller"
    content: Mapped[str] = mapped_column(Text)
    timestamp: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    call: Mapped["Call"] = relationship(back_populates="turns")

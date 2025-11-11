"""Agent configuration model."""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, JSON, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base


class AgentConfig(Base):
    """Stores AI agent configuration options."""

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("user.id", ondelete="CASCADE"), unique=True, nullable=False)

    preferred_voice_id: Mapped[str | None] = mapped_column(String(255))
    preferred_voice_name: Mapped[str | None] = mapped_column(String(255))
    voice_tone: Mapped[str | None] = mapped_column(String(100))
    greeting_message: Mapped[str | None] = mapped_column(Text)
    knowledge_base: Mapped[str | None] = mapped_column(Text)
    scripted_prompts: Mapped[list[str] | None] = mapped_column(JSON)
    fallback_message: Mapped[str | None] = mapped_column(Text)

    metadata: Mapped[dict | None] = mapped_column(JSON)

    assigned_phone_number: Mapped[str | None] = mapped_column(String(32))
    assigned_phone_sid: Mapped[str | None] = mapped_column(String(64))
    assigned_phone_friendly_name: Mapped[str | None] = mapped_column(String(255))

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    owner: Mapped["app.models.user.User"] = relationship(back_populates="agent_config")

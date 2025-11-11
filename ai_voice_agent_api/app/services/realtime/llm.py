"""Language model integration scaffolding."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol


@dataclass(slots=True)
class AgentTurn:
    text: str
    metadata: dict[str, str] | None = None


class ConversationModel(Protocol):
    """Protocol describing a conversational LLM."""

    async def generate_reply(self, *, transcript: list[AgentTurn], context: dict[str, str]) -> AgentTurn:
        """Generate the next assistant turn."""


class DummyConversationModel:
    """Placeholder LLM implementation used for scaffolding."""

    async def generate_reply(  # pragma: no cover - placeholder
        self,
        *,
        transcript: list[AgentTurn],
        context: dict[str, str],
    ) -> AgentTurn:
        del transcript, context
        return AgentTurn(text="[LLM response placeholder]")

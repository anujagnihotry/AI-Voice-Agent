"""AI Voice Agent backend package."""

from importlib.metadata import version, PackageNotFoundError

try:
    __version__ = version("ai_voice_agent_api")
except PackageNotFoundError:  # pragma: no cover - during development the package isn't installed
    __version__ = "0.1.0"

__all__ = ["__version__"]

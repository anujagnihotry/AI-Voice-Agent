"""Configure application logging."""

import logging
from typing import Any

from structlog import configure
from structlog.processors import JSONRenderer, TimeStamper
from structlog.stdlib import LoggerFactory, add_logger_name, add_log_level

from .config import get_settings


def setup_logging() -> None:
    """Configure standard logging and structlog."""
    settings = get_settings()
    logging.basicConfig(
        format="%(message)s",
        level=getattr(logging, settings.logging.level.upper(), logging.INFO),
    )

    processors: list[Any] = [
        add_log_level,
        add_logger_name,
        TimeStamper(fmt="iso"),
    ]

    if settings.logging.json:
        processors.append(JSONRenderer())

    configure(
        processors=processors,
        logger_factory=LoggerFactory(),
    )

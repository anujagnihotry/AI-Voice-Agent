"""FastAPI application entrypoint."""

import asyncio

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.api import api_router
from app.core.config import get_settings
from app.core.logging import setup_logging
from app.db import base  # noqa: F401
from app.db.base import Base
from app.db.session import engine


def create_application() -> FastAPI:
    """Create and configure FastAPI application."""
    setup_logging()
    settings = get_settings()
    app = FastAPI(title=settings.project_name)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.frontend_origin, "http://localhost:3000"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(api_router, prefix=settings.api_v1_prefix)

    return app


app = create_application()


@app.on_event("startup")
async def on_startup() -> None:
    """Initialize database metadata."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


@app.on_event("shutdown")
async def on_shutdown() -> None:
    """Placeholder for shutdown actions."""
    await asyncio.sleep(0)

"""Health check endpoint."""

from fastapi import APIRouter

router = APIRouter()


@router.get("/ping", summary="Health check")
async def ping() -> dict[str, str]:
    """Return health status."""
    return {"status": "ok"}

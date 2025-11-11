"""Main API router."""

from fastapi import APIRouter

from app.api.routes import agent, auth, business, dashboard, ping, realtime, twilio

api_router = APIRouter()
api_router.include_router(ping.router, prefix="/ping", tags=["health"])
api_router.include_router(auth.router, prefix="/auth")
api_router.include_router(business.router)
api_router.include_router(agent.router)
api_router.include_router(twilio.router)
api_router.include_router(realtime.router)
api_router.include_router(dashboard.router)

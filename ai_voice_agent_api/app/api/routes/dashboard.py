"""Dashboard statistics endpoints."""

from __future__ import annotations

from sqlalchemy import func, select
from sqlalchemy.orm import joinedload

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db_session
from app.crud import agent_config as agent_config_crud
from app.models.call import Call
from app.models.user import User
from app.schemas.dashboard import CallDetail, CallListItem, StatsOverview

router = APIRouter(prefix="/stats", tags=["dashboard"])


@router.get("/overview", response_model=StatsOverview)
async def get_overview_stats(
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_db_session),
) -> StatsOverview:
    """Return aggregate usage statistics for the authenticated user."""
    calls_query = select(
        func.count(Call.id),
        func.coalesce(func.sum(Call.duration_seconds), 0),
        func.coalesce(func.sum(Call.estimated_cost_usd), 0),
    ).where(Call.user_id == current_user.id)
    result = await session.execute(calls_query)
    total_calls, total_duration_seconds, total_cost = result.one()

    config = await agent_config_crud.get_by_user_id(session, user_id=current_user.id)

    return StatsOverview(
        total_calls=total_calls,
        total_minutes=round((total_duration_seconds or 0) / 60, 2),
        estimated_cost=float(total_cost or 0),
        assigned_phone_number=config.assigned_phone_number if config else None,
    )


@router.get("/calls", response_model=list[CallListItem])
async def list_calls(
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_db_session),
) -> list[CallListItem]:
    """Return a list of recent calls."""
    query = (
        select(Call)
        .where(Call.user_id == current_user.id)
        .order_by(Call.started_at.desc().nullslast())
        .limit(100)
        .options(joinedload(Call.transcript))
    )
    calls = (await session.execute(query)).scalars().all()
    items: list[CallListItem] = []
    for call in calls:
        preview = None
        if call.transcript and call.transcript.content:
            preview = call.transcript.content[:180]
        items.append(
            CallListItem(
                id=call.id,
                caller_number=call.caller_number,
                call_status=call.call_status,
                started_at=call.started_at,
                duration_seconds=call.duration_seconds,
                transcript_preview=preview,
            )
        )
    return items


@router.get("/calls/{call_id}", response_model=CallDetail)
async def get_call_detail(
    call_id: int,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_db_session),
) -> CallDetail:
    """Return a detailed view of a single call, including transcript."""
    query = (
        select(Call)
        .where(Call.id == call_id, Call.user_id == current_user.id)
        .options(joinedload(Call.transcript), joinedload(Call.turns))
    )
    call = (await session.execute(query)).scalars().first()
    if not call:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Call not found.")

    transcript_text = call.transcript.content if call.transcript else None
    turns = [
        {
            "speaker": turn.speaker,
            "content": turn.content,
            "timestamp": turn.timestamp.isoformat() if turn.timestamp else "",
        }
        for turn in sorted(call.turns, key=lambda t: t.timestamp or t.id)
    ]

    return CallDetail(
        id=call.id,
        caller_number=call.caller_number,
        call_status=call.call_status,
        started_at=call.started_at,
        ended_at=call.ended_at,
        duration_seconds=call.duration_seconds,
        estimated_cost_usd=float(call.estimated_cost_usd) if call.estimated_cost_usd else None,
        transcript=transcript_text,
        turns=turns,
    )

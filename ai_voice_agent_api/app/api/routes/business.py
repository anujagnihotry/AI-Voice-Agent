"""Business profile routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db_session
from app.crud import business as business_crud
from app.models.user import User
from app.schemas.business import BusinessCreate, BusinessRead, BusinessUpdate

router = APIRouter(prefix="/business", tags=["business"])


@router.get("/me", response_model=BusinessRead | None)
async def get_my_business_profile(
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_db_session),
) -> BusinessRead | None:
    """Return the authenticated user's business profile, if present."""
    business = await business_crud.get_by_user_id(session, user_id=current_user.id)
    if not business:
        return None
    return BusinessRead.model_validate(business)


@router.post("", response_model=BusinessRead, status_code=status.HTTP_201_CREATED)
async def create_or_replace_business_profile(
    payload: BusinessCreate,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_db_session),
) -> BusinessRead:
    """Create or replace the business profile for the authenticated user."""
    business = await business_crud.upsert(session, user_id=current_user.id, payload=payload)
    await session.commit()
    return BusinessRead.model_validate(business)


@router.patch("", response_model=BusinessRead)
async def update_business_profile(
    payload: BusinessUpdate,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_db_session),
) -> BusinessRead:
    """Update selected fields on the business profile."""
    if not payload.model_dump(exclude_unset=True):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No fields provided for update.")

    business = await business_crud.upsert(session, user_id=current_user.id, payload=payload)
    await session.commit()
    return BusinessRead.model_validate(business)

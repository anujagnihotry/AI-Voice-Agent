"""Authentication routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db_session
from app.core.security import create_access_token, create_refresh_token, get_password_hash, verify_password
from app.crud import user as user_crud
from app.models.user import User
from app.schemas.user import AuthResponse, Token, UserCreate, UserLogin, UserRead


router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/signup", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def signup(
    payload: UserCreate,
    session: AsyncSession = Depends(get_db_session),
) -> AuthResponse:
    """Register a new user with email and password."""
    existing = await user_crud.get_by_email(session, email=payload.email)
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    hashed_password = get_password_hash(payload.password)
    user = await user_crud.create(
        session,
        email=payload.email,
        hashed_password=hashed_password,
        full_name=payload.full_name,
    )
    await session.commit()

    tokens = _generate_token_pair(user)
    return AuthResponse(user=UserRead.model_validate(user), tokens=tokens)


@router.post("/login", response_model=AuthResponse)
async def login(
    payload: UserLogin,
    session: AsyncSession = Depends(get_db_session),
) -> AuthResponse:
    """Authenticate a user via JSON payload."""
    user = await user_crud.get_by_email(session, email=payload.email)
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password")

    tokens = _generate_token_pair(user)
    return AuthResponse(user=UserRead.model_validate(user), tokens=tokens)


@router.post("/login/form", response_model=AuthResponse, include_in_schema=False)
async def login_with_form(
    form_data: OAuth2PasswordRequestForm = Depends(),
    session: AsyncSession = Depends(get_db_session),
) -> AuthResponse:
    """OAuth2 password flow compatibility endpoint."""
    user = await user_crud.get_by_email(session, email=form_data.username)
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password")

    tokens = _generate_token_pair(user)
    return AuthResponse(user=UserRead.model_validate(user), tokens=tokens)


@router.get("/me", response_model=UserRead)
async def get_me(current_user: User = Depends(get_current_user)) -> UserRead:
    """Return the currently authenticated user."""
    return UserRead.model_validate(current_user)


def _generate_token_pair(user: User) -> Token:
    access_token = create_access_token(str(user.id))
    refresh_token = create_refresh_token(str(user.id))
    return Token(access_token=access_token, refresh_token=refresh_token)

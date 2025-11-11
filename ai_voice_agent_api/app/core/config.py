"""Application configuration and settings."""

from functools import lru_cache
from typing import Any

from pydantic import BaseModel, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class LoggingSettings(BaseModel):
    level: str = Field(default="INFO", description="Root log level.")
    json: bool = Field(default=False, description="Whether to emit JSON logs.")


class SecuritySettings(BaseModel):
    jwt_secret_key: str = Field(default="change-me", description="JWT secret key.")
    jwt_algorithm: str = Field(default="HS256", description="JWT signing algorithm.")
    access_token_expire_minutes: int = Field(default=60 * 24, description="Token lifetime in minutes.")
    refresh_token_expire_minutes: int = Field(default=60 * 24 * 14, description="Refresh token lifetime.")
    password_salt_rounds: int = Field(default=12, description="Number of bcrypt salt rounds.")


class DatabaseSettings(BaseModel):
    url: str = Field(
        default="postgresql+asyncpg://postgres:postgres@localhost:5432/ai_voice_agent",
        description="SQLAlchemy database URL.",
    )
    echo: bool = Field(default=False, description="Enable SQLAlchemy echo for debugging.")


class TwilioSettings(BaseModel):
    account_sid: str = Field(default="", description="Twilio Account SID.")
    auth_token: str = Field(default="", description="Twilio Auth Token.")
    voice_webhook_url: str = Field(default="", description="Public URL for Twilio voice webhook.")
    status_callback_url: str = Field(default="", description="Public URL for Twilio status callback.")
    base_country: str = Field(default="US", description="Default country to search for phone numbers.")


class ElevenLabsSettings(BaseModel):
    api_key: str = Field(default="", description="ElevenLabs API key.")
    default_voice_id: str = Field(default="", description="Default voice ID if user has not set one.")
    enable_low_latency: bool = Field(default=True, description="Use ElevenLabs low-latency options if available.")


class OpenAISettings(BaseModel):
    api_key: str = Field(default="", description="OpenAI API key for LLM interactions.")
    model: str = Field(default="gpt-4o-mini", description="Default OpenAI model to use for conversations.")


class GoogleCalendarSettings(BaseModel):
    client_id: str = Field(default="", description="Google API client ID.")
    client_secret: str = Field(default="", description="Google API client secret.")
    redirect_uri: str = Field(default="", description="OAuth redirect URI.")
    scopes: list[str] = Field(
        default_factory=lambda: [
            "https://www.googleapis.com/auth/calendar",
            "https://www.googleapis.com/auth/calendar.events",
        ],
        description="OAuth scopes for Google Calendar access.",
    )


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="AI_AGENT_", env_file=".env", env_ignore_empty=True)

    project_name: str = Field(default="AI Voice Agent Platform")
    api_v1_prefix: str = Field(default="/api")
    frontend_origin: str = Field(default="http://localhost:5173")

    logging: LoggingSettings = Field(default_factory=LoggingSettings)
    security: SecuritySettings = Field(default_factory=SecuritySettings)
    database: DatabaseSettings = Field(default_factory=DatabaseSettings)
    twilio: TwilioSettings = Field(default_factory=TwilioSettings)
    elevenlabs: ElevenLabsSettings = Field(default_factory=ElevenLabsSettings)
    openai: OpenAISettings = Field(default_factory=OpenAISettings)
    google_calendar: GoogleCalendarSettings = Field(default_factory=GoogleCalendarSettings)

    def dict(self, *args: Any, **kwargs: Any) -> dict[str, Any]:
        """Return settings as a dictionary, ensuring nested models convert correctly."""
        data = super().model_dump(*args, **kwargs)
        return data


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return cached Settings instance."""
    return Settings()

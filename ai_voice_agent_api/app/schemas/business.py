"""Business schemas."""

from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class BusinessBase(BaseModel):
    name: str = Field(examples=["Blossom Skin Spa"])
    business_type: str | None = Field(default=None, examples=["Beauty and Wellness"])
    location: str | None = Field(default=None, examples=["New York City"])
    working_hours: str | None = Field(default=None, examples=["Mon–Sat, 9am–6pm"])
    booking_duration: str | None = Field(default=None, examples=["30 minutes"])
    availability_info: str | None = Field(default=None, examples=["Available 9am–5pm, every hour"])
    contact_email: EmailStr | None = Field(default=None, examples=["hello@blossomspa.com"])
    calendar_integration: str | None = Field(default=None, examples=["Google Calendar"])
    additional_notes: str | None = Field(default=None, examples=["We have 3 estheticians on staff."])


class BusinessCreate(BusinessBase):
    pass


class BusinessUpdate(BaseModel):
    name: str | None = None
    business_type: str | None = None
    location: str | None = None
    working_hours: str | None = None
    booking_duration: str | None = None
    availability_info: str | None = None
    contact_email: EmailStr | None = None
    calendar_integration: str | None = None
    additional_notes: str | None = None


class BusinessRead(BusinessBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

from typing import Literal

from pydantic import BaseModel, Field, field_validator
from app.schemas.planner import PlannerResult


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=320, pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
    password: str = Field(min_length=10, max_length=128)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        return " ".join(value.split())


class LoginRequest(BaseModel):
    email: str = Field(min_length=5, max_length=320, pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
    password: str = Field(min_length=1, max_length=128)


class UserProfile(BaseModel):
    id: str
    name: str
    email: str
    avatar: str = ""


class AuthResponse(BaseModel):
    user: UserProfile


ResourceType = Literal["destination", "experience", "hotel"]


class FavoriteRequest(BaseModel):
    resourceType: ResourceType
    externalId: str = Field(min_length=1, max_length=255)
    snapshot: dict[str, object]


class FavoriteItem(FavoriteRequest):
    id: str


class FavoriteCollection(BaseModel):
    items: list[FavoriteItem]


class TripRequest(BaseModel):
    itinerary: PlannerResult


class TripItem(BaseModel):
    id: str
    itinerary: PlannerResult
    version: int


class TripCollection(BaseModel):
    items: list[TripItem]


class SearchHistoryItem(BaseModel):
    type: Literal["Flights", "Hotels", "Experiences", "Cars"]
    origin: str = Field(default="", max_length=160)
    destination: str = Field(default="", max_length=160)
    startDate: str = Field(default="", max_length=10)
    endDate: str = Field(default="", max_length=10)
    travellers: int = Field(default=1, ge=1, le=20)


class SearchHistoryCollection(BaseModel):
    items: list[SearchHistoryItem]


class BookingItem(BaseModel):
    id: str
    type: Literal["Hotel", "Flight", "Experience"]
    title: str
    subtitle: str
    date: str
    price: float
    currency: str
    status: Literal["Upcoming", "Completed", "Cancelled"]
    image: str


class BookingCollection(BaseModel):
    items: list[BookingItem]

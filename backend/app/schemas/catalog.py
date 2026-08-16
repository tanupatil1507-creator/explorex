from typing import Literal

from pydantic import BaseModel, Field


class Destination(BaseModel):
    id: str
    slug: str
    city: str
    country: str
    region: str
    image: str
    gallery: list[str] = Field(default_factory=list)
    tagline: str
    description: str
    rating: float = 0
    reviews: int = 0
    price: int = 0
    budget: Literal["Smart", "Comfort", "Luxury"] = "Comfort"
    weather: Literal["Sunny", "Mild", "Tropical", "Cool"] | None = None
    categories: list[str] = Field(default_factory=list)
    bestTime: str = ""
    duration: str = ""


class Experience(BaseModel):
    id: str
    title: str
    location: str
    category: Literal["Adventure", "Food", "Wildlife", "Culture", "Luxury", "Family"]
    image: str
    price: int = 0
    duration: str = ""
    rating: float = 0
    reviews: int = 0
    featured: bool = False


class Hotel(BaseModel):
    id: str
    name: str
    city: str
    image: str
    price: int = 0
    rating: float = 0
    reviews: int = 0
    amenities: list[str] = Field(default_factory=list)


class LocationSuggestion(BaseModel):
    id: str
    label: str


class CatalogFilters(BaseModel):
    countries: list[str] = Field(default_factory=list)
    budgets: list[str] = Field(default_factory=list)
    weather: list[str] = Field(default_factory=list)
    categories: list[str] = Field(default_factory=list)


class CatalogPage(BaseModel):
    items: list[Destination]
    total: int
    filters: CatalogFilters
    nextPageToken: str | None = None


class ExperiencePage(BaseModel):
    items: list[Experience]
    total: int
    categories: list[str]
    nextPageToken: str | None = None


class HotelPage(BaseModel):
    items: list[Hotel]
    total: int
    nextPageToken: str | None = None


class NearbyPage(BaseModel):
    places: list[Experience]
    attractions: list[Experience]
    hotels: list[Hotel]

from typing import Annotated, Literal

import httpx
from fastapi import APIRouter, HTTPException, Query, Request, status
from fastapi.responses import Response
from sqlalchemy import text

from app.api.dependencies import CatalogServiceDep, PlannerServiceDep, SettingsDep
from app.core.errors import CapabilityUnavailableError, ProviderNotConfiguredError
from app.providers.google_places import GooglePlacesProvider
from app.schemas.catalog import CatalogPage, Destination, ExperiencePage, HotelPage, LocationSuggestion, NearbyPage
from app.schemas.planner import PlannerRequest, PlannerResult

router = APIRouter()


@router.get("/health/live", tags=["health"])
async def liveness() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/health/ready", tags=["health"])
async def readiness(request: Request) -> dict[str, object]:
    redis_ok = False
    database_ok = False
    try:
        redis_ok = bool(await request.app.state.redis.ping())
    except Exception:
        pass
    try:
        async with request.app.state.db_engine.connect() as connection:
            database_ok = bool((await connection.execute(text("SELECT 1"))).scalar_one())
    except Exception:
        pass
    state = "ok" if redis_ok and database_ok else "degraded"
    return {"status": state, "dependencies": {"redis": redis_ok, "database": database_ok}}


@router.get("/catalog/destinations", response_model=CatalogPage, tags=["catalog"])
async def destinations(
    service: CatalogServiceDep,
    query: Annotated[str, Query(max_length=120)] = "",
    limit: Annotated[int, Query(ge=1, le=20)] = 12,
    pageToken: Annotated[str | None, Query(max_length=1000)] = None,
) -> CatalogPage:
    return await service.destinations(query, limit, pageToken)


@router.get("/catalog/destinations/{slug}", response_model=Destination, tags=["catalog"])
async def destination(slug: str, service: CatalogServiceDep) -> Destination:
    return await service.destination(slug)


@router.get("/catalog/experiences", response_model=ExperiencePage, tags=["catalog"])
async def experiences(
    service: CatalogServiceDep,
    query: Annotated[str, Query(max_length=120)] = "",
    location: Annotated[str, Query(max_length=120)] = "",
    limit: Annotated[int, Query(ge=1, le=20)] = 12,
    pageToken: Annotated[str | None, Query(max_length=1000)] = None,
) -> ExperiencePage:
    return await service.experiences(query, location, limit, pageToken)


@router.get("/catalog/hotels", response_model=HotelPage, tags=["catalog"])
async def hotels(
    service: CatalogServiceDep,
    location: Annotated[str, Query(min_length=2, max_length=120)],
    limit: Annotated[int, Query(ge=1, le=20)] = 12,
    pageToken: Annotated[str | None, Query(max_length=1000)] = None,
) -> HotelPage:
    return await service.hotels(location, limit, pageToken)


@router.get("/catalog/locations", response_model=list[LocationSuggestion], tags=["catalog"])
async def locations(
    service: CatalogServiceDep,
    query: Annotated[str, Query(min_length=2, max_length=120)],
) -> list[LocationSuggestion]:
    return await service.autocomplete(query)


@router.get("/catalog/nearby", response_model=NearbyPage, tags=["catalog"])
async def nearby(
    service: CatalogServiceDep,
    query: Annotated[str, Query(max_length=120)] = "",
    latitude: Annotated[float | None, Query(ge=-90, le=90)] = None,
    longitude: Annotated[float | None, Query(ge=-180, le=180)] = None,
    radius: Annotated[int, Query(ge=500, le=50000)] = 5000,
    limit: Annotated[int, Query(ge=1, le=8)] = 6,
) -> NearbyPage:
    has_coordinates = latitude is not None and longitude is not None
    if not has_coordinates and len(query.strip()) < 2:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Nearby discovery needs a location or a city query")
    return await service.nearby(query, latitude, longitude, radius, limit)


@router.get("/catalog/photos/{name:path}", include_in_schema=False)
async def photo(name: str, maxWidth: Annotated[int, Query(ge=64, le=2400)], settings: SettingsDep) -> Response:
    async with httpx.AsyncClient(follow_redirects=True, timeout=settings.provider_timeout_seconds) as client:
        provider = GooglePlacesProvider(settings, client)
        media = await client.get(
            provider.photo_media_url(name, maxWidth),
            headers=provider.photo_headers(),
        )
        media.raise_for_status()
        return Response(
            content=media.content,
            media_type=media.headers.get("content-type", "image/jpeg"),
            headers={"Cache-Control": "public, max-age=86400, stale-while-revalidate=604800"},
        )


@router.get("/search", tags=["search"])
async def search(
    type: Literal["Flights", "Hotels", "Experiences", "Cars"],
    destination: Annotated[str, Query(max_length=120)],
    service: CatalogServiceDep,
) -> list[object]:
    if type == "Hotels":
        return list((await service.hotels(destination, 16, None)).items)
    if type == "Experiences":
        return list((await service.experiences("", destination, 16, None)).items)
    raise CapabilityUnavailableError(
        f"{type} requires a contracted live inventory supplier; Google Places and Tavily are not booking APIs."
    )


@router.post("/planner/generate", response_model=PlannerResult, tags=["planner"])
async def generate_plan(payload: PlannerRequest, service: PlannerServiceDep) -> PlannerResult:
    return await service.generate(payload)

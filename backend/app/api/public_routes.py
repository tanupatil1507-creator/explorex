from fastapi import APIRouter, status
from sqlalchemy.dialects.postgresql import insert

from app.api.dependencies import DbSessionDep
from app.db.models import NewsletterSubscriber
from app.schemas.public_content import (
    CuratedItinerary,
    CuratedItineraryCollection,
    NewsletterSubscriptionRequest,
    NewsletterSubscriptionResponse,
    PublicBootstrap,
)
from app.services.public_content import PublicContentService

router = APIRouter(prefix="/public", tags=["public content"])


@router.get("/bootstrap", response_model=PublicBootstrap)
async def bootstrap(db: DbSessionDep) -> PublicBootstrap:
    return await PublicContentService(db).bootstrap()


@router.get("/itineraries", response_model=CuratedItineraryCollection)
async def itineraries(db: DbSessionDep) -> CuratedItineraryCollection:
    return CuratedItineraryCollection(items=await PublicContentService(db).itineraries())


@router.get("/itineraries/{slug}", response_model=CuratedItinerary)
async def itinerary(slug: str, db: DbSessionDep) -> CuratedItinerary:
    return await PublicContentService(db).itinerary(slug)


@router.post(
    "/newsletter/subscriptions",
    response_model=NewsletterSubscriptionResponse,
    status_code=status.HTTP_201_CREATED,
)
async def subscribe(payload: NewsletterSubscriptionRequest, db: DbSessionDep) -> NewsletterSubscriptionResponse:
    normalized = str(payload.email).strip().lower()
    statement = (
        insert(NewsletterSubscriber)
        .values(email=normalized, status="active")
        .on_conflict_do_update(index_elements=[NewsletterSubscriber.email], set_={"status": "active"})
    )
    await db.execute(statement)
    await db.commit()
    return NewsletterSubscriptionResponse(subscribed=True)

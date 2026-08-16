from datetime import UTC, datetime

import orjson
from fastapi import APIRouter, HTTPException, Request, Response, status
from sqlalchemy import delete, select

from app.api.dependencies import AuthDep, CsrfAuthDep, DbSessionDep, SettingsDep
from app.db.models import Booking, Favorite, SearchHistory, Trip
from app.schemas.user import (
    AuthResponse,
    BookingCollection,
    BookingItem,
    FavoriteCollection,
    FavoriteItem,
    FavoriteRequest,
    LoginRequest,
    RegisterRequest,
    SearchHistoryCollection,
    SearchHistoryItem,
    TripCollection,
    TripItem,
    TripRequest,
    UserProfile,
)
from app.services.identity import (
    EmailAlreadyRegisteredError,
    IdentityService,
    InvalidCredentialsError,
    profile,
)

router = APIRouter()


def booking_item(record: Booking) -> BookingItem:
    snapshot = record.snapshot
    booking_type = str(snapshot.get("type", "Experience"))
    if booking_type not in {"Hotel", "Flight", "Experience"}:
        booking_type = "Experience"
    status_value = record.status.capitalize()
    if status_value not in {"Upcoming", "Completed", "Cancelled"}:
        status_value = "Upcoming"
    return BookingItem(
        id=str(record.id),
        type=booking_type,
        title=str(snapshot.get("title", "Travel booking")),
        subtitle=str(snapshot.get("subtitle", "")),
        date=str(snapshot.get("date", "")),
        price=record.total_minor / 100,
        currency=record.currency,
        status=status_value,
        image=str(snapshot.get("image", "")),
    )


@router.post("/auth/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED, tags=["identity"])
async def register(
    payload: RegisterRequest,
    request: Request,
    response: Response,
    db: DbSessionDep,
    settings: SettingsDep,
) -> AuthResponse:
    service = IdentityService(settings)
    try:
        user = await service.register(db, payload)
    except EmailAlreadyRegisteredError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="An account already exists for this email") from exc
    await service.start_session(db, user, request, response)
    return AuthResponse(user=profile(user))


@router.post("/auth/login", response_model=AuthResponse, tags=["identity"])
async def login(
    payload: LoginRequest,
    request: Request,
    response: Response,
    db: DbSessionDep,
    settings: SettingsDep,
) -> AuthResponse:
    service = IdentityService(settings)
    try:
        user = await service.login(db, payload)
    except InvalidCredentialsError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Email or password is incorrect") from exc
    await service.start_session(db, user, request, response)
    return AuthResponse(user=profile(user))


@router.get("/auth/me", response_model=UserProfile, tags=["identity"])
async def me(auth: AuthDep) -> UserProfile:
    return profile(auth.user)


@router.post("/auth/logout", status_code=status.HTTP_204_NO_CONTENT, tags=["identity"])
async def logout(
    response: Response,
    auth: CsrfAuthDep,
    db: DbSessionDep,
    settings: SettingsDep,
) -> None:
    auth.session.revoked_at = datetime.now(UTC)
    await db.commit()
    IdentityService(settings).clear_session_cookies(response)


@router.get("/users/me/favorites", response_model=FavoriteCollection, tags=["users"])
async def favorites(auth: AuthDep, db: DbSessionDep) -> FavoriteCollection:
    records = (
        await db.execute(
            select(Favorite)
            .where(Favorite.user_id == auth.user.id)
            .order_by(Favorite.created_at.desc())
        )
    ).scalars().all()
    return FavoriteCollection(
        items=[
            FavoriteItem(
                id=str(item.id),
                resourceType=item.resource_type,
                externalId=item.external_id,
                snapshot=item.snapshot,
            )
            for item in records
        ]
    )


@router.put("/users/me/favorites", response_model=FavoriteItem, tags=["users"])
async def save_favorite(
    payload: FavoriteRequest,
    auth: CsrfAuthDep,
    db: DbSessionDep,
) -> FavoriteItem:
    if len(orjson.dumps(payload.snapshot)) > 100_000:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="Favorite snapshot is too large")
    record = (
        await db.execute(
            select(Favorite).where(
                Favorite.user_id == auth.user.id,
                Favorite.resource_type == payload.resourceType,
                Favorite.external_id == payload.externalId,
            )
        )
    ).scalar_one_or_none()
    if record:
        record.snapshot = payload.snapshot
    else:
        record = Favorite(
            user_id=auth.user.id,
            resource_type=payload.resourceType,
            external_id=payload.externalId,
            snapshot=payload.snapshot,
        )
        db.add(record)
    await db.commit()
    await db.refresh(record)
    return FavoriteItem(id=str(record.id), **payload.model_dump())


@router.delete("/users/me/favorites/{resource_type}/{external_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["users"])
async def remove_favorite(
    resource_type: str,
    external_id: str,
    auth: CsrfAuthDep,
    db: DbSessionDep,
) -> None:
    if resource_type not in {"destination", "experience", "hotel"}:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Unknown favorite type")
    await db.execute(
        delete(Favorite).where(
            Favorite.user_id == auth.user.id,
            Favorite.resource_type == resource_type,
            Favorite.external_id == external_id,
        )
    )
    await db.commit()


@router.get("/users/me/trips", response_model=TripCollection, tags=["users"])
async def trips(auth: AuthDep, db: DbSessionDep) -> TripCollection:
    records = (
        await db.execute(select(Trip).where(Trip.owner_id == auth.user.id).order_by(Trip.updated_at.desc()))
    ).scalars().all()
    return TripCollection(items=[TripItem(id=str(item.id), itinerary=item.itinerary, version=item.version) for item in records])


@router.get("/users/me/bookings", response_model=BookingCollection, tags=["users"])
async def bookings(auth: AuthDep, db: DbSessionDep) -> BookingCollection:
    records = (
        await db.execute(
            select(Booking).where(Booking.user_id == auth.user.id).order_by(Booking.updated_at.desc())
        )
    ).scalars().all()
    return BookingCollection(items=[booking_item(item) for item in records])


@router.put("/users/me/trips", response_model=TripItem, tags=["users"])
async def save_trip(payload: TripRequest, auth: CsrfAuthDep, db: DbSessionDep) -> TripItem:
    source_id = payload.itinerary.id
    record = (
        await db.execute(select(Trip).where(Trip.owner_id == auth.user.id, Trip.source_id == source_id))
    ).scalar_one_or_none()
    itinerary = payload.itinerary.model_dump(mode="json")
    citations = [item.model_dump(mode="json") for item in payload.itinerary.citations]
    if record:
        record.title = payload.itinerary.title
        record.itinerary = itinerary
        record.citations = citations
        record.version += 1
    else:
        record = Trip(
            owner_id=auth.user.id,
            source_id=source_id,
            title=payload.itinerary.title,
            itinerary=itinerary,
            citations=citations,
            generation_metadata={"generatedBy": payload.itinerary.generatedBy},
        )
        db.add(record)
    await db.commit()
    await db.refresh(record)
    return TripItem(id=str(record.id), itinerary=record.itinerary, version=record.version)


@router.get("/users/me/searches", response_model=SearchHistoryCollection, tags=["users"])
async def searches(auth: AuthDep, db: DbSessionDep) -> SearchHistoryCollection:
    records = (
        await db.execute(
            select(SearchHistory)
            .where(SearchHistory.user_id == auth.user.id)
            .order_by(SearchHistory.created_at.desc())
            .limit(20)
        )
    ).scalars().all()
    return SearchHistoryCollection(items=[SearchHistoryItem(type=item.search_type, origin=item.origin, destination=item.destination, startDate=item.start_date, endDate=item.end_date, travellers=item.travellers) for item in records])


@router.post("/users/me/searches", status_code=status.HTTP_204_NO_CONTENT, tags=["users"])
async def save_search(payload: SearchHistoryItem, auth: CsrfAuthDep, db: DbSessionDep) -> None:
    db.add(SearchHistory(user_id=auth.user.id, search_type=payload.type, origin=payload.origin, destination=payload.destination, start_date=payload.startDate, end_date=payload.endDate, travellers=payload.travellers))
    await db.flush()
    stale_ids = (
        await db.execute(
            select(SearchHistory.id)
            .where(SearchHistory.user_id == auth.user.id)
            .order_by(SearchHistory.created_at.desc())
            .offset(20)
        )
    ).scalars().all()
    if stale_ids:
        await db.execute(delete(SearchHistory).where(SearchHistory.id.in_(stale_ids)))
    await db.commit()

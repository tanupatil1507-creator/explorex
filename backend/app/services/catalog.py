import asyncio

from app.providers.google_places import GooglePlacesProvider
from app.schemas.catalog import (
    CatalogFilters,
    CatalogPage,
    Destination,
    ExperiencePage,
    HotelPage,
    LocationSuggestion,
    NearbyPage,
)
from app.services.cache import JsonCache


class CatalogService:
    def __init__(self, places: GooglePlacesProvider, cache: JsonCache) -> None:
        self.places = places
        self.cache = cache

    async def destinations(
        self,
        query: str,
        limit: int,
        page_token: str | None,
    ) -> CatalogPage:
        if not query.strip():
            return CatalogPage(items=[], total=0, filters=CatalogFilters(), nextPageToken=None)
        key = self.cache.key("destinations", query, limit, page_token)

        async def load() -> dict[str, object]:
            records, next_token = await self.places.text_search(query.strip(), limit=max(limit, 5), page_token=page_token)
            locality_records = [
                record for record in records
                if "locality" in {str(item) for item in record.get("types", [])}
            ][:limit]
            items = [self.places.to_destination(record) for record in locality_records]
            filters = CatalogFilters(
                countries=sorted({item.country for item in items if item.country}),
                categories=sorted({category for item in items for category in item.categories}),
            )
            return CatalogPage(
                items=items,
                total=len(items),
                filters=filters,
                nextPageToken=next_token,
            ).model_dump(mode="json")

        return CatalogPage.model_validate(await self.cache.remember(key, load))

    async def destination(self, slug: str) -> Destination:
        place_id = slug.rsplit("--", 1)[-1]
        key = self.cache.key("destination", place_id)

        async def load() -> dict[str, object]:
            record = await self.places.details(place_id)
            return self.places.to_destination(record).model_dump(mode="json")

        return Destination.model_validate(await self.cache.remember(key, load))

    async def experiences(
        self,
        query: str,
        location: str,
        limit: int,
        page_token: str | None,
    ) -> ExperiencePage:
        resolved_query = " ".join(part for part in [query or "top things to do", location] if part)
        key = self.cache.key("experiences", resolved_query, limit, page_token)

        async def load() -> dict[str, object]:
            records, next_token = await self.places.text_search(
                resolved_query,
                limit=limit,
                page_token=page_token,
                included_type="tourist_attraction",
            )
            items = [self.places.to_experience(record, location or "ExploreX pick") for record in records]
            return ExperiencePage(
                items=items,
                total=len(items),
                categories=sorted({item.category for item in items}),
                nextPageToken=next_token,
            ).model_dump(mode="json")

        return ExperiencePage.model_validate(await self.cache.remember(key, load))

    async def hotels(
        self,
        location: str,
        limit: int,
        page_token: str | None,
    ) -> HotelPage:
        key = self.cache.key("hotels", location, limit, page_token)

        async def load() -> dict[str, object]:
            records, next_token = await self.places.text_search(
                f"hotels in {location}".strip(),
                limit=limit,
                page_token=page_token,
                included_type="hotel",
            )
            items = [self.places.to_hotel(record, location) for record in records]
            return HotelPage(items=items, total=len(items), nextPageToken=next_token).model_dump(mode="json")

        return HotelPage.model_validate(await self.cache.remember(key, load))

    async def autocomplete(self, query: str) -> list[LocationSuggestion]:
        key = self.cache.key("autocomplete", query.lower())

        async def load() -> list[dict[str, str]]:
            suggestions = await self.places.autocomplete(query)
            return [suggestion.model_dump(mode="json") for suggestion in suggestions]

        cached = await self.cache.remember(key, load, ttl=300)
        return [LocationSuggestion.model_validate(item) for item in cached]

    async def nearby(
        self,
        query: str,
        latitude: float | None,
        longitude: float | None,
        radius: int,
        limit: int,
    ) -> NearbyPage:
        normalized_query = query.strip()
        bias = (latitude, longitude) if latitude is not None and longitude is not None else None
        key = self.cache.key("nearby", normalized_query.lower(), latitude, longitude, radius, limit)

        async def load() -> dict[str, object]:
            suffix = f" in {normalized_query}" if normalized_query else ""
            common = {"limit": limit, "location_bias": bias, "radius_meters": radius}
            (place_records, _), (attraction_records, _), (hotel_records, _) = await asyncio.gather(
                self.places.text_search(
                    f"popular places nearby{suffix}",
                    rank_preference="DISTANCE" if bias else None,
                    **common,
                ),
                self.places.text_search(
                    f"top attractions nearby{suffix}",
                    included_type="tourist_attraction",
                    rank_preference="DISTANCE" if bias else None,
                    **common,
                ),
                self.places.text_search(
                    f"hotels nearby{suffix}",
                    included_type="hotel",
                    **common,
                ),
            )
            result = NearbyPage(
                places=[self.places.to_experience(record, "") for record in place_records],
                attractions=[self.places.to_experience(record, "") for record in attraction_records],
                hotels=[self.places.to_hotel(record, "") for record in hotel_records],
            )
            return result.model_dump(mode="json")

        return NearbyPage.model_validate(await self.cache.remember(key, load, ttl=300))

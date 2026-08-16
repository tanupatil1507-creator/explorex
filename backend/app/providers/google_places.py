import re
from collections.abc import Mapping
from urllib.parse import quote

import httpx
from tenacity import retry, retry_if_exception_type, stop_after_attempt, wait_exponential_jitter

from app.core.config import Settings
from app.core.errors import ProviderError, ProviderNotConfiguredError
from app.schemas.catalog import Destination, Experience, Hotel, LocationSuggestion

PLACE_FIELDS = ",".join(
    [
        "places.id",
        "places.displayName",
        "places.formattedAddress",
        "places.location",
        "places.types",
        "places.rating",
        "places.userRatingCount",
        "places.priceLevel",
        "places.photos",
        "places.editorialSummary",
        "nextPageToken",
    ]
)
DETAIL_FIELDS = ",".join(
    [
        "id",
        "displayName",
        "formattedAddress",
        "location",
        "types",
        "rating",
        "userRatingCount",
        "priceLevel",
        "photos",
        "editorialSummary",
    ]
)


def _text(value: object, default: str = "") -> str:
    if isinstance(value, Mapping):
        text = value.get("text")
        return str(text) if text else default
    return default


def _slugify(value: str) -> str:
    normalized = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return normalized or "place"


class GooglePlacesProvider:
    def __init__(self, settings: Settings, client: httpx.AsyncClient) -> None:
        self.settings = settings
        self.client = client

    @property
    def configured(self) -> bool:
        return self.settings.google_places_api_key is not None

    def _headers(self, fields: str) -> dict[str, str]:
        if not self.settings.google_places_api_key:
            raise ProviderNotConfiguredError("GOOGLE_PLACES_API_KEY is not configured")
        return {
            "X-Goog-Api-Key": self.settings.google_places_api_key.get_secret_value(),
            "X-Goog-FieldMask": fields,
            "Content-Type": "application/json",
        }

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential_jitter(initial=0.3, max=3),
        retry=retry_if_exception_type((httpx.TimeoutException, httpx.NetworkError)),
        reraise=True,
    )
    async def text_search(
        self,
        query: str,
        *,
        limit: int = 12,
        page_token: str | None = None,
        included_type: str | None = None,
        location_bias: tuple[float, float] | None = None,
        radius_meters: float = 5000,
        rank_preference: str | None = None,
    ) -> tuple[list[dict[str, object]], str | None]:
        payload: dict[str, object] = {
            "textQuery": query,
            "pageSize": min(limit, self.settings.max_search_results),
            "languageCode": "en",
        }
        if page_token:
            payload["pageToken"] = page_token
        if included_type:
            payload["includedType"] = included_type
            payload["strictTypeFiltering"] = True
        if location_bias:
            latitude, longitude = location_bias
            payload["locationBias"] = {
                "circle": {
                    "center": {"latitude": latitude, "longitude": longitude},
                    "radius": radius_meters,
                }
            }
        if rank_preference:
            payload["rankPreference"] = rank_preference
        response = await self.client.post(
            f"{str(self.settings.google_places_base_url).rstrip('/')}/places:searchText",
            headers=self._headers(PLACE_FIELDS),
            json=payload,
        )
        if response.is_error:
            raise ProviderError(f"Google Places search failed with status {response.status_code}")
        data = response.json()
        return list(data.get("places", [])), data.get("nextPageToken")

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential_jitter(initial=0.3, max=3),
        retry=retry_if_exception_type((httpx.TimeoutException, httpx.NetworkError)),
        reraise=True,
    )
    async def details(self, place_id: str) -> dict[str, object]:
        response = await self.client.get(
            f"{str(self.settings.google_places_base_url).rstrip('/')}/places/{quote(place_id, safe='')}",
            headers=self._headers(DETAIL_FIELDS),
        )
        if response.is_error:
            raise ProviderError(f"Google Places detail failed with status {response.status_code}")
        return response.json()

    async def autocomplete(self, query: str, limit: int = 8) -> list[LocationSuggestion]:
        places, _ = await self.text_search(query, limit=limit)
        return [
            LocationSuggestion(id=str(place.get("id", "")), label=_text(place.get("displayName")))
            for place in places
            if place.get("id") and _text(place.get("displayName"))
        ]

    def photo_path(self, photo: object, max_width: int = 1200) -> str:
        if not isinstance(photo, Mapping) or not photo.get("name"):
            return ""
        name = quote(str(photo["name"]), safe="/")
        return f"/api/v1/catalog/photos/{name}?maxWidth={max_width}"

    def photo_media_url(self, name: str, max_width: int) -> str:
        if not self.settings.google_places_api_key:
            raise ProviderNotConfiguredError("GOOGLE_PLACES_API_KEY is not configured")
        return (
            f"{str(self.settings.google_places_base_url).rstrip('/')}/{name}/media"
            f"?maxWidthPx={max_width}&skipHttpRedirect=false"
        )

    def photo_headers(self) -> dict[str, str]:
        if not self.settings.google_places_api_key:
            raise ProviderNotConfiguredError("GOOGLE_PLACES_API_KEY is not configured")
        return {"X-Goog-Api-Key": self.settings.google_places_api_key.get_secret_value()}

    def to_destination(self, place: Mapping[str, object]) -> Destination:
        name = _text(place.get("displayName"), "Unknown place")
        address = str(place.get("formattedAddress", ""))
        address_parts = [part.strip() for part in address.split(",") if part.strip()]
        country = address_parts[-1] if address_parts else ""
        region = address_parts[-2] if len(address_parts) > 1 else country
        photos = list(place.get("photos", [])) if isinstance(place.get("photos"), list) else []
        images = [self.photo_path(photo) for photo in photos[:4] if self.photo_path(photo)]
        rating = float(place.get("rating", 0) or 0)
        reviews = int(place.get("userRatingCount", 0) or 0)
        provider_types = [str(item) for item in place.get("types", [])]
        types = [
            item.replace("_", " ").title()
            for item in provider_types
            if item not in {"locality", "political"}
        ]
        if "locality" in provider_types:
            types.insert(0, "City")
        _, budget = self._price(place.get("priceLevel"))
        place_id = str(place.get("id", ""))
        summary = _text(place.get("editorialSummary"))
        return Destination(
            id=place_id,
            slug=f"{_slugify(name)}--{place_id}",
            city=name,
            country=country,
            region=region,
            image=images[0] if images else "",
            gallery=images,
            tagline=summary or f"Discover {name}",
            description=summary or address,
            rating=rating,
            reviews=reviews,
            price=0,
            budget=budget,
            weather=None,
            categories=types[:5] or ["Destination"],
        )

    def to_hotel(self, place: Mapping[str, object], city: str) -> Hotel:
        photos = list(place.get("photos", [])) if isinstance(place.get("photos"), list) else []
        image = self.photo_path(photos[0]) if photos else ""
        return Hotel(
            id=str(place.get("id", "")),
            name=_text(place.get("displayName"), "Hotel"),
            city=city or str(place.get("formattedAddress", "")),
            image=image,
            price=0,
            rating=float(place.get("rating", 0) or 0),
            reviews=int(place.get("userRatingCount", 0) or 0),
            amenities=[],
        )

    def to_experience(self, place: Mapping[str, object], location: str) -> Experience:
        photos = list(place.get("photos", [])) if isinstance(place.get("photos"), list) else []
        image = self.photo_path(photos[0]) if photos else ""
        category = self._experience_category(place.get("types"))
        return Experience(
            id=str(place.get("id", "")),
            title=_text(place.get("displayName"), "Experience"),
            location=location or str(place.get("formattedAddress", "")),
            category=category,
            image=image,
            price=0,
            rating=float(place.get("rating", 0) or 0),
            reviews=int(place.get("userRatingCount", 0) or 0),
            featured=float(place.get("rating", 0) or 0) >= 4.5,
        )

    @staticmethod
    def _price(price_level: object) -> tuple[int, str]:
        levels = {
            "PRICE_LEVEL_FREE": (0, "Smart"),
            "PRICE_LEVEL_INEXPENSIVE": (0, "Smart"),
            "PRICE_LEVEL_MODERATE": (0, "Comfort"),
            "PRICE_LEVEL_EXPENSIVE": (0, "Luxury"),
            "PRICE_LEVEL_VERY_EXPENSIVE": (0, "Luxury"),
        }
        return levels.get(str(price_level), (0, "Comfort"))

    @staticmethod
    def _experience_category(types: object) -> str:
        values = {str(value) for value in types} if isinstance(types, list) else set()
        if values & {"zoo", "wildlife_park", "aquarium"}:
            return "Wildlife"
        if values & {"restaurant", "cafe", "food"}:
            return "Food"
        if values & {"amusement_park", "hiking_area", "ski_resort"}:
            return "Adventure"
        if values & {"spa", "resort_hotel"}:
            return "Luxury"
        if values & {"museum", "art_gallery", "historical_place", "tourist_attraction"}:
            return "Culture"
        return "Family"

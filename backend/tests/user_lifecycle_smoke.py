"""Run manually in the API image to verify the real account lifecycle."""
import asyncio

from fastapi.testclient import TestClient
from sqlalchemy import delete

from app.core.config import Settings
from app.db.models import User
from app.db.session import create_engine, create_session_factory
from app.main import create_app

EMAIL = "account-lifecycle-smoke@example.test"
PASSWORD = "correct-horse-battery-staple"


async def cleanup(settings: Settings) -> None:
    engine = create_engine(settings.database_url)
    sessions = create_session_factory(engine)
    async with sessions() as db:
        await db.execute(delete(User).where(User.email == EMAIL))
        await db.commit()
    await engine.dispose()


def main() -> None:
    settings = Settings(environment="test", trusted_hosts=["testserver"])
    asyncio.run(cleanup(settings))
    try:
        with TestClient(create_app(settings)) as client:
            registered = client.post(
                "/api/v1/auth/register",
                json={"name": "Lifecycle Test", "email": EMAIL, "password": PASSWORD},
            )
            assert registered.status_code == 201, registered.text
            assert client.get("/api/v1/users/me/favorites").json() == {"items": []}

            csrf = client.cookies.get(settings.csrf_cookie_name)
            assert csrf
            favorite = {
                "resourceType": "destination",
                "externalId": "test-place",
                "snapshot": {
                    "id": "test-place",
                    "slug": "test-place--test-place",
                    "city": "Test Place",
                    "country": "Test Country",
                    "region": "Test Region",
                    "image": "",
                    "gallery": [],
                    "tagline": "Lifecycle verification",
                    "description": "Created only for an automated smoke test.",
                    "rating": 0,
                    "reviews": 0,
                    "price": 0,
                    "budget": "Comfort",
                    "weather": "Mild",
                    "categories": [],
                    "bestTime": "Check local seasonality",
                    "duration": "3–5 days",
                },
            }
            saved = client.put("/api/v1/users/me/favorites", json=favorite, headers={"X-CSRF-Token": csrf})
            assert saved.status_code == 200, saved.text
            search = {"type": "Hotels", "origin": "Pune", "destination": "Jaipur", "startDate": "2026-11-01", "endDate": "2026-11-05", "travellers": 2}
            assert client.post("/api/v1/users/me/searches", json=search, headers={"X-CSRF-Token": csrf}).status_code == 204
            itinerary = {
                "id": "smoke-trip",
                "title": "Lifecycle trip",
                "summary": "A persisted test itinerary.",
                "durationDays": 1,
                "route": "Jaipur",
                "estimatedPerPerson": 100,
                "currency": "USD",
                "days": [{"day": 1, "title": "Test day", "place": "Jaipur", "activities": [{"time": "09:00", "title": "Test activity", "description": "Lifecycle verification", "placeQuery": "Jaipur"}]}],
                "budget": [{"label": "Test", "amount": 100}],
                "citations": [],
                "generatedBy": "smoke-test",
            }
            assert client.put("/api/v1/users/me/trips", json={"itinerary": itinerary}, headers={"X-CSRF-Token": csrf}).status_code == 200

        with TestClient(create_app(settings)) as returning_client:
            logged_in = returning_client.post("/api/v1/auth/login", json={"email": EMAIL, "password": PASSWORD})
            assert logged_in.status_code == 200, logged_in.text
            restored = returning_client.get("/api/v1/users/me/favorites")
            assert restored.status_code == 200 and len(restored.json()["items"]) == 1, restored.text
            assert len(returning_client.get("/api/v1/users/me/trips").json()["items"]) == 1
            assert len(returning_client.get("/api/v1/users/me/searches").json()["items"]) == 1
            csrf = returning_client.cookies.get(settings.csrf_cookie_name)
            removed = returning_client.delete(
                "/api/v1/users/me/favorites/destination/test-place",
                headers={"X-CSRF-Token": csrf},
            )
            assert removed.status_code == 204, removed.text
            logged_out = returning_client.post("/api/v1/auth/logout", headers={"X-CSRF-Token": csrf})
            assert logged_out.status_code == 204, logged_out.text
            assert returning_client.get("/api/v1/auth/me").status_code == 401
        print("user lifecycle smoke test: passed")
    finally:
        asyncio.run(cleanup(settings))


if __name__ == "__main__":
    main()

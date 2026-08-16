"""Run manually to verify planner grounding is passed to the LLM adapter."""
import asyncio
from types import SimpleNamespace

from app.providers.tavily import ResearchResult
from app.schemas.planner import PlannerDraft, PlannerRequest
from app.services.planner import PlannerService


class FakeTavily:
    def __init__(self) -> None:
        self.queries: list[str] = []

    async def research(self, query: str) -> list[ResearchResult]:
        self.queries.append(query)
        assert "top attractions" in query and "areas to stay" in query
        return [
            ResearchResult(
                title="Current destination guidance",
                url="https://example.test/guidance",
                content="Use public transport and verify seasonal opening times.",
            )
        ]

    async def research_with_answer(self, query: str) -> tuple[list[ResearchResult], str]:
        self.queries.append(query)
        return (
            [
                ResearchResult(
                    title="Current Rome prices",
                    url="https://example.test/prices",
                    content="Current mid-range unit prices for Rome.",
                )
            ],
            """ACCOMMODATION_PER_ROOM_NIGHT_USD=140-180
FOOD_PER_PERSON_DAY_USD=45-55
LOCAL_TRANSPORT_PER_PERSON_DAY_USD=15-20
ROUTE_TRANSPORT_PER_PERSON_TRIP_USD=50-70
ATTRACTIONS_PER_PERSON_DAY_USD=30-40
ORIGIN_TRANSPORT_PER_PERSON_TRIP_USD=0-0""",
        )


class FakePlaces:
    configured = True

    def __init__(self) -> None:
        self.queries: list[str] = []

    async def text_search(self, query: str, *, limit: int = 12, **_kwargs):
        self.queries.append(query)
        if query.startswith("top attractions"):
            name, types = "Colosseum", ["historical_place", "tourist_attraction"]
        elif query.startswith("recommended hotels"):
            name, types = "Hotel Artemide", ["hotel"]
        else:
            name, types = "Trastevere food walk", ["tourist_attraction", "restaurant"]
        return (
            [
                {
                    "displayName": {"text": name},
                    "formattedAddress": "Rome, Italy",
                    "types": types,
                    "rating": 4.7,
                    "userRatingCount": 1200,
                }
            ],
            None,
        )


class FakeOllama:
    settings = SimpleNamespace(ollama_model="fake-llama")

    def __init__(self) -> None:
        self.prompt = ""

    async def generate_itinerary(self, prompt: str, expected_days: int) -> PlannerDraft:
        self.prompt = prompt
        assert expected_days == 2
        return PlannerDraft(
            title="Unrelated research title",
            summary="A compact grounded plan.",
            durationDays=2,
            route="Rome",
            estimatedPerPerson=99,
            days=[
                {
                    "day": day,
                    "title": f"Rome day {day}",
                    "place": "Rome",
                    "activities": [
                        {
                            "time": "09:00",
                            "title": "Grounded activity",
                            "description": "Based on supplied place context.",
                            "placeQuery": "Colosseum Rome",
                        }
                    ],
                }
                for day in range(1, 3)
            ],
            budget=[
                {"label": "Accommodation", "unitCost": 180, "quantity": 2, "unit": "night", "amount": 360},
                {"label": "Food", "unitCost": 55, "quantity": 1, "unit": "day", "amount": 55},
                {"label": "Local transport", "unitCost": 20, "quantity": 1, "unit": "day", "amount": 20},
                {"label": "Attractions", "unitCost": 70, "quantity": 1, "unit": "trip", "amount": 70},
                {"label": "Flights from an invented origin", "unitCost": 900, "quantity": 1, "unit": "return", "amount": 900},
            ],
        )


class FakeCache:
    @staticmethod
    def key(namespace: str, *parts: object) -> str:
        return f"{namespace}:{parts!r}"

    async def remember(self, _key: str, loader, **_kwargs):
        return await loader()


async def verify() -> None:
    places = FakePlaces()
    tavily = FakeTavily()
    ollama = FakeOllama()
    planner = PlannerService(tavily, places, ollama, FakeCache())
    prompt = 'Create a relaxed 2-day version of "Grounded Rome" following Rome'
    result = await planner.generate(PlannerRequest(prompt=prompt, travellers=2))

    assert result.durationDays == 2
    assert result.title == "Grounded Rome"
    assert result.estimatedPerPerson == 313.5
    assert sum(item.amount for item in result.budget) == result.estimatedPerPerson
    assert all("flight" not in item.label.lower() for item in result.budget)
    assert result.budget[0].quantity == 1
    assert result.budget[1].quantity == 2
    assert len(tavily.queries) == 2
    assert any("Research current mid-range prices in USD" in query for query in tavily.queries)
    assert len(places.queries) == 3
    assert all(prompt in query for query in places.queries)
    assert "Google Places candidates grouped as attractions, hotels, and experiences" in ollama.prompt
    assert "Colosseum" in ollama.prompt
    assert "Hotel Artemide" in ollama.prompt
    assert "Trastevere food walk" in ollama.prompt
    assert "Current price evidence requested in USD" in ollama.prompt
    assert "ACCOMMODATION_PER_ROOM_NIGHT_USD=140-180" in ollama.prompt
    assert "divide room costs sensibly across 2 traveller(s)" in ollama.prompt
    print("planner enrichment smoke test: passed")


if __name__ == "__main__":
    asyncio.run(verify())

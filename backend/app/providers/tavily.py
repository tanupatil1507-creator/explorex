import httpx
from pydantic import BaseModel, HttpUrl
from tenacity import retry, retry_if_exception_type, stop_after_attempt, wait_exponential_jitter

from app.core.config import Settings
from app.core.errors import ProviderError, ProviderNotConfiguredError


class ResearchResult(BaseModel):
    title: str
    url: HttpUrl
    content: str


class TavilyProvider:
    def __init__(self, settings: Settings, client: httpx.AsyncClient) -> None:
        self.settings = settings
        self.client = client

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential_jitter(initial=0.3, max=3),
        retry=retry_if_exception_type((httpx.TimeoutException, httpx.NetworkError)),
        reraise=True,
    )
    async def _search(self, query: str, *, include_answer: bool = False) -> tuple[list[ResearchResult], str]:
        if not self.settings.tavily_api_key:
            raise ProviderNotConfiguredError("TAVILY_API_KEY is not configured")
        response = await self.client.post(
            f"{str(self.settings.tavily_base_url).rstrip('/')}/search",
            json={
                "api_key": self.settings.tavily_api_key.get_secret_value(),
                "query": query,
                "search_depth": "advanced",
                "topic": "general",
                "max_results": 6,
                "include_answer": "advanced" if include_answer else False,
                "include_raw_content": False,
            },
        )
        if response.is_error:
            raise ProviderError(f"Tavily search failed with status {response.status_code}")
        results: list[ResearchResult] = []
        for item in response.json().get("results", []):
            try:
                results.append(ResearchResult.model_validate(item))
            except ValueError:
                continue
        answer = str(response.json().get("answer", ""))[:4000] if include_answer else ""
        return results, answer

    async def research(self, query: str) -> list[ResearchResult]:
        results, _ = await self._search(query)
        return results

    async def research_with_answer(self, query: str) -> tuple[list[ResearchResult], str]:
        return await self._search(query, include_answer=True)

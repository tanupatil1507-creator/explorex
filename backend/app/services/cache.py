import hashlib
import json
import logging
from collections.abc import Awaitable, Callable
from typing import TypeVar

from redis.asyncio import Redis

T = TypeVar("T")
logger = logging.getLogger(__name__)


class JsonCache:
    def __init__(self, redis: Redis, default_ttl: int) -> None:
        self.redis = redis
        self.default_ttl = default_ttl

    @staticmethod
    def key(namespace: str, *parts: object) -> str:
        digest = hashlib.sha256(json.dumps(parts, sort_keys=True, default=str).encode()).hexdigest()
        return f"explorex:v4:{namespace}:{digest}"

    async def remember(
        self,
        key: str,
        loader: Callable[[], Awaitable[T]],
        *,
        ttl: int | None = None,
    ) -> T:
        try:
            cached = await self.redis.get(key)
            if cached:
                return json.loads(cached)
        except Exception:
            logger.warning("Redis read failed; continuing without cache", exc_info=True)
        value = await loader()
        try:
            await self.redis.set(key, json.dumps(value, default=str), ex=ttl or self.default_ttl)
        except Exception:
            logger.warning("Redis write failed; continuing without cache", exc_info=True)
        return value

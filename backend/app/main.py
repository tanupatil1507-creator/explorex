import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from uuid import uuid4

import httpx
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import ORJSONResponse
from redis.asyncio import Redis

from app.api.routes import router
from app.api.user_routes import router as user_router
from app.api.public_routes import router as public_router
from app.core.config import Settings, get_settings
from app.core.errors import CapabilityUnavailableError, ProviderError, ProviderNotConfiguredError
from app.core.logging import configure_logging
from app.db.session import create_engine, create_session_factory
from app.services.cache import JsonCache

logger = logging.getLogger(__name__)


def create_app(settings: Settings | None = None) -> FastAPI:
    resolved = settings or get_settings()
    configure_logging(resolved.log_level)

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        timeout = httpx.Timeout(resolved.provider_timeout_seconds, connect=5.0)
        app.state.settings = resolved
        app.state.http_client = httpx.AsyncClient(timeout=timeout, follow_redirects=False)
        app.state.redis = Redis.from_url(resolved.redis_url, decode_responses=True)
        app.state.cache = JsonCache(app.state.redis, resolved.catalog_cache_seconds)
        app.state.db_engine = create_engine(resolved.database_url)
        app.state.db_sessions = create_session_factory(app.state.db_engine)
        yield
        await app.state.http_client.aclose()
        await app.state.redis.aclose()
        await app.state.db_engine.dispose()

    app = FastAPI(
        title=resolved.app_name,
        version="1.0.0",
        docs_url=None if resolved.is_production else "/docs",
        redoc_url=None if resolved.is_production else "/redoc",
        default_response_class=ORJSONResponse,
        lifespan=lifespan,
    )
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=resolved.trusted_hosts)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=resolved.cors_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "X-CSRF-Token", "X-Request-ID"],
    )

    @app.middleware("http")
    async def request_context(request: Request, call_next):
        request_id = request.headers.get("X-Request-ID", str(uuid4()))[:128]
        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=(self)"
        return response

    @app.exception_handler(ProviderNotConfiguredError)
    async def provider_not_configured(_request: Request, exc: ProviderNotConfiguredError):
        return ORJSONResponse(
            status_code=503,
            content={"code": "provider_not_configured", "message": str(exc), "retryable": False},
        )

    @app.exception_handler(CapabilityUnavailableError)
    async def capability_unavailable(_request: Request, exc: CapabilityUnavailableError):
        return ORJSONResponse(
            status_code=501,
            content={"code": "capability_unavailable", "message": str(exc), "retryable": False},
        )

    @app.exception_handler(ProviderError)
    async def provider_error(_request: Request, exc: ProviderError):
        logger.warning("Upstream provider request failed", exc_info=exc)
        return ORJSONResponse(
            status_code=502,
            content={"code": "provider_error", "message": "A travel data provider failed.", "retryable": True},
        )

    app.include_router(router, prefix=resolved.api_prefix)
    app.include_router(user_router, prefix=resolved.api_prefix)
    app.include_router(public_router, prefix=resolved.api_prefix)
    return app


app = create_app()

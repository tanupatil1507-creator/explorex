from collections.abc import AsyncIterator
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Annotated

import httpx
from fastapi import Cookie, Depends, Header, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.providers.google_places import GooglePlacesProvider
from app.providers.ollama import OllamaProvider
from app.providers.tavily import TavilyProvider
from app.services.cache import JsonCache
from app.services.catalog import CatalogService
from app.services.planner import PlannerService
from app.core.security import token_hash
from app.db.models import User, UserSession


def settings(request: Request) -> Settings:
    return request.app.state.settings


def http_client(request: Request) -> httpx.AsyncClient:
    return request.app.state.http_client


def cache(request: Request) -> JsonCache:
    return request.app.state.cache


SettingsDep = Annotated[Settings, Depends(settings)]
HttpClientDep = Annotated[httpx.AsyncClient, Depends(http_client)]
CacheDep = Annotated[JsonCache, Depends(cache)]


async def db_session(request: Request) -> AsyncIterator[AsyncSession]:
    async with request.app.state.db_sessions() as session:
        yield session


DbSessionDep = Annotated[AsyncSession, Depends(db_session)]


@dataclass
class AuthContext:
    user: User
    session: UserSession


async def authenticated(
    request: Request,
    db: DbSessionDep,
) -> AuthContext:
    settings_value: Settings = request.app.state.settings
    raw_token = request.cookies.get(settings_value.session_cookie_name)
    if not raw_token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")
    result = await db.execute(
        select(UserSession, User)
        .join(User, User.id == UserSession.user_id)
        .where(UserSession.token_hash == token_hash(raw_token))
    )
    row = result.one_or_none()
    if not row:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session is invalid")
    user_session, user = row
    now = datetime.now(UTC)
    if user_session.revoked_at or user_session.expires_at <= now or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session has expired")
    return AuthContext(user=user, session=user_session)


AuthDep = Annotated[AuthContext, Depends(authenticated)]


async def csrf_protected(
    request: Request,
    auth: AuthDep,
    csrf_header: Annotated[str | None, Header(alias="X-CSRF-Token")] = None,
) -> AuthContext:
    settings_value: Settings = request.app.state.settings
    csrf_cookie = request.cookies.get(settings_value.csrf_cookie_name)
    if not csrf_header or not csrf_cookie or csrf_header != csrf_cookie or token_hash(csrf_header) != auth.session.csrf_hash:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="CSRF validation failed")
    return auth


CsrfAuthDep = Annotated[AuthContext, Depends(csrf_protected)]


def catalog_service(settings: SettingsDep, client: HttpClientDep, json_cache: CacheDep) -> CatalogService:
    return CatalogService(GooglePlacesProvider(settings, client), json_cache)


def planner_service(settings: SettingsDep, client: HttpClientDep, json_cache: CacheDep) -> PlannerService:
    return PlannerService(
        TavilyProvider(settings, client),
        GooglePlacesProvider(settings, client),
        OllamaProvider(settings, client),
        json_cache,
    )


CatalogServiceDep = Annotated[CatalogService, Depends(catalog_service)]
PlannerServiceDep = Annotated[PlannerService, Depends(planner_service)]

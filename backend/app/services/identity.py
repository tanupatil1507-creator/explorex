from datetime import UTC, datetime, timedelta

from fastapi import Request, Response
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.core.security import hash_password, new_token, token_hash, verify_password
from app.db.models import User, UserSession
from app.schemas.user import LoginRequest, RegisterRequest, UserProfile


class EmailAlreadyRegisteredError(RuntimeError):
    pass


class InvalidCredentialsError(RuntimeError):
    pass


def profile(user: User) -> UserProfile:
    return UserProfile(id=str(user.id), name=user.display_name, email=user.email, avatar=user.avatar_url or "")


class IdentityService:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    async def register(self, db: AsyncSession, payload: RegisterRequest) -> User:
        email = payload.email.lower().strip()
        user = User(email=email, display_name=payload.name, password_hash=await hash_password(payload.password))
        db.add(user)
        try:
            await db.commit()
        except IntegrityError as exc:
            await db.rollback()
            raise EmailAlreadyRegisteredError from exc
        await db.refresh(user)
        return user

    async def login(self, db: AsyncSession, payload: LoginRequest) -> User:
        email = payload.email.lower().strip()
        user = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
        if not user or not user.is_active or not await verify_password(payload.password, user.password_hash):
            raise InvalidCredentialsError
        return user

    async def start_session(self, db: AsyncSession, user: User, request: Request, response: Response) -> None:
        raw_token = new_token()
        raw_csrf = new_token()
        expires = datetime.now(UTC) + timedelta(days=self.settings.session_ttl_days)
        forwarded = request.headers.get("x-forwarded-for", "").split(",", 1)[0].strip()
        session = UserSession(
            user_id=user.id,
            token_hash=token_hash(raw_token),
            csrf_hash=token_hash(raw_csrf),
            expires_at=expires,
            user_agent=request.headers.get("user-agent", "")[:500] or None,
            ip_address=(forwarded or request.client.host if request.client else None),
        )
        db.add(session)
        await db.commit()
        cookie_options = {
            "secure": self.settings.is_production,
            "httponly": True,
            "samesite": "strict",
            "max_age": self.settings.session_ttl_days * 86400,
            "path": "/",
        }
        response.set_cookie(self.settings.session_cookie_name, raw_token, **cookie_options)
        response.set_cookie(
            self.settings.csrf_cookie_name,
            raw_csrf,
            secure=self.settings.is_production,
            httponly=False,
            samesite="strict",
            max_age=self.settings.session_ttl_days * 86400,
            path="/",
        )

    def clear_session_cookies(self, response: Response) -> None:
        response.delete_cookie(self.settings.session_cookie_name, path="/")
        response.delete_cookie(self.settings.csrf_cookie_name, path="/")

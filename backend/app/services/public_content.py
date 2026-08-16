from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import ContentBlock
from app.schemas.public_content import (
    AboutContent,
    CuratedItinerary,
    HomeContent,
    NewsletterContent,
    PublicBootstrap,
    SiteContent,
    Testimonial,
)


class PublicContentService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def _one(self, scope: str, key: str) -> dict[str, object]:
        value = (
            await self.db.execute(
                select(ContentBlock.value).where(
                    ContentBlock.scope == scope,
                    ContentBlock.key == key,
                    ContentBlock.locale == "en",
                    ContentBlock.published.is_(True),
                )
            )
        ).scalar_one_or_none()
        if value is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Published content was not found")
        return value

    async def _many(self, scope: str) -> list[dict[str, object]]:
        return list(
            (
                await self.db.execute(
                    select(ContentBlock.value)
                    .where(
                        ContentBlock.scope == scope,
                        ContentBlock.locale == "en",
                        ContentBlock.published.is_(True),
                    )
                    .order_by(ContentBlock.key)
                )
            ).scalars().all()
        )

    async def bootstrap(self) -> PublicBootstrap:
        return PublicBootstrap(
            site=SiteContent.model_validate(await self._one("site", "default")),
            home=HomeContent.model_validate(await self._one("home", "default")),
            testimonials=[Testimonial.model_validate(item) for item in await self._many("testimonial")],
            newsletter=NewsletterContent.model_validate(await self._one("newsletter", "default")),
            about=AboutContent.model_validate(await self._one("about", "default")),
        )

    async def itineraries(self) -> list[CuratedItinerary]:
        return [CuratedItinerary.model_validate(item) for item in await self._many("itinerary")]

    async def itinerary(self, slug: str) -> CuratedItinerary:
        return CuratedItinerary.model_validate(await self._one("itinerary", slug))

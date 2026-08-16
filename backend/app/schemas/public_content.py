from datetime import datetime

from pydantic import BaseModel, Field, HttpUrl

from app.schemas.planner import PlannerResult


class LinkItem(BaseModel):
    label: str
    href: str


class FooterGroup(BaseModel):
    title: str
    links: list[LinkItem]


class SiteContent(BaseModel):
    navigation: list[LinkItem]
    footerGroups: list[FooterGroup]
    tagline: str
    copyright: str
    contactEmail: str = Field(pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


class HeroContent(BaseModel):
    eyebrow: str
    title: str
    accent: str
    description: str
    image: HttpUrl
    imageAlt: str
    trustSignals: list[str]
    featureImages: list[HttpUrl]


class SectionContent(BaseModel):
    eyebrow: str
    title: str
    description: str


class PlannerPromo(BaseModel):
    eyebrow: str
    title: str
    description: str
    image: HttpUrl
    previewTitle: str
    previewMeta: str
    previewItems: list[str]
    benefits: list[str]
    cta: LinkItem


class HomeContent(BaseModel):
    hero: HeroContent
    destinations: SectionContent
    experiences: SectionContent
    planner: PlannerPromo
    itineraries: SectionContent
    nearby: SectionContent
    featuredDestinationQueries: list[str]


class Testimonial(BaseModel):
    id: str
    name: str
    role: str
    avatar: HttpUrl
    quote: str
    trip: str


class NewsletterContent(BaseModel):
    eyebrow: str
    title: str
    description: str
    privacyNotice: str


class Principle(BaseModel):
    title: str
    description: str


class Stat(BaseModel):
    value: str
    label: str


class AboutContent(BaseModel):
    eyebrow: str
    title: str
    description: str
    heroImages: list[HttpUrl]
    purposeEyebrow: str
    purposeTitle: str
    purposeDescription: str
    principles: list[Principle]
    teamEyebrow: str
    teamTitle: str
    teamDescription: str
    teamImage: HttpUrl
    stats: list[Stat]
    reasonsEyebrow: str
    reasonsTitle: str
    reasons: list[str]


class PublicBootstrap(BaseModel):
    site: SiteContent
    home: HomeContent
    testimonials: list[Testimonial]
    newsletter: NewsletterContent
    about: AboutContent


class CuratedItinerary(BaseModel):
    slug: str
    image: HttpUrl
    tags: list[str]
    itinerary: PlannerResult
    publishedAt: datetime


class CuratedItineraryCollection(BaseModel):
    items: list[CuratedItinerary]


class NewsletterSubscriptionRequest(BaseModel):
    email: str = Field(min_length=5, max_length=320, pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


class NewsletterSubscriptionResponse(BaseModel):
    subscribed: bool

"""Add public editorial content and newsletter subscriptions.

Revision ID: 20260816_0004
Revises: 20260816_0003
"""
from collections.abc import Sequence
from datetime import UTC, datetime
from uuid import uuid4

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "20260816_0004"
down_revision: str | None = "20260816_0003"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


JAPAN_IMAGE = "https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=1600&q=85"
ITALY_IMAGE = "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1600&q=85"
SOUTH_AFRICA_IMAGE = "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1600&q=85"
PEOPLE_IMAGE = "https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=1600&q=85"
LANDSCAPE_IMAGE = "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1600&q=85"
HERO_IMAGE = "https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?auto=format&fit=crop&w=2000&q=88"


def activity(time: str, title: str, description: str, place: str) -> dict[str, str]:
    return {"time": time, "title": title, "description": description, "placeQuery": place}


def day(number: int, title: str, place: str, activities: list[dict[str, str]]) -> dict[str, object]:
    return {"day": number, "title": title, "place": place, "activities": activities}


def itinerary(
    slug: str,
    title: str,
    summary: str,
    route: str,
    image: str,
    tags: list[str],
    price: float,
    days: list[dict[str, object]],
) -> dict[str, object]:
    return {
        "slug": slug,
        "image": image,
        "tags": tags,
        "publishedAt": "2026-08-16T00:00:00Z",
        "itinerary": {
            "id": f"curated:{slug}",
            "title": title,
            "summary": summary,
            "durationDays": len(days),
            "route": route,
            "estimatedPerPerson": price,
            "currency": "USD",
            "days": days,
            "budget": [
                {"label": "Stays", "amount": round(price * 0.42, 2)},
                {"label": "Local transport", "amount": round(price * 0.18, 2)},
                {"label": "Food and experiences", "amount": round(price * 0.40, 2)},
            ],
            "citations": [],
            "generatedBy": "ExploreX editorial",
        },
    }


SITE = {
    "navigation": [
        {"label": "Home", "href": "/"},
        {"label": "Destinations", "href": "/destinations"},
        {"label": "Experiences", "href": "/experiences"},
        {"label": "Itineraries", "href": "/itineraries"},
        {"label": "Journal", "href": "/blog"},
        {"label": "About", "href": "/about"},
    ],
    "footerGroups": [
        {"title": "Explore", "links": [
            {"label": "Destinations", "href": "/destinations"},
            {"label": "Experiences", "href": "/experiences"},
            {"label": "Curated itineraries", "href": "/itineraries"},
            {"label": "AI planner", "href": "/planner"},
        ]},
        {"title": "Company", "links": [
            {"label": "About ExploreX", "href": "/about"},
            {"label": "Travel journal", "href": "/blog"},
        ]},
        {"title": "Your account", "links": [
            {"label": "Saved places", "href": "/wishlist"},
            {"label": "Saved trips", "href": "/itinerary"},
            {"label": "Bookings", "href": "/bookings"},
        ]},
    ],
    "tagline": "Live place discovery, practical curated routes and private trip planning in one place.",
    "copyright": "© 2026 ExploreX Travel Co.",
    "contactEmail": "hello@explorex.travel",
}


HOME = {
    "hero": {
        "eyebrow": "Live discovery and thoughtful planning",
        "title": "Go where you feel",
        "accent": "alive.",
        "description": "Explore real places from Google, begin with an editor-built route, or create a personal itinerary with ExploreX AI.",
        "image": HERO_IMAGE,
        "imageAlt": "Mount Fuji beyond a tranquil lake",
        "trustSignals": ["Live place discovery", "Private saved trips", "Research-backed AI plans"],
        "featureImages": [ITALY_IMAGE, JAPAN_IMAGE],
    },
    "destinations": {
        "eyebrow": "Live destination discovery",
        "title": "Places worth leaving home for.",
        "description": "Destination options are retrieved from Google Places and refreshed by the ExploreX catalog service.",
    },
    "experiences": {
        "eyebrow": "Explore what is there",
        "title": "Experiences with a story.",
        "description": "Discover attractions and things to do using current place data, then save the ones that interest you.",
    },
    "planner": {
        "eyebrow": "ExploreX AI planner",
        "title": "A trip built around your preferences.",
        "description": "Describe your pace, interests and constraints. ExploreX researches the destination and produces a day-by-day route you can save to your account.",
        "image": LANDSCAPE_IMAGE,
        "previewTitle": "Your route is ready",
        "previewMeta": "Day-by-day and editable",
        "previewItems": ["Research the destination", "Balance travel time and activities", "Save the result privately"],
        "benefits": ["Tavily-backed destination research", "Local Llama generation", "Saved only when you choose"],
        "cta": {"label": "Plan with ExploreX AI", "href": "/planner"},
    },
    "itineraries": {
        "eyebrow": "Curated starting points",
        "title": "Start with a practical route.",
        "description": "Published itineraries are maintained in the ExploreX content catalog and can be saved to a signed-in account.",
    },
}


NEWSLETTER = {
    "eyebrow": "The Sunday departure",
    "title": "One useful travel idea, once a week.",
    "description": "New destinations, practical routes and product updates without daily inbox clutter.",
    "privacyNotice": "You can unsubscribe at any time. Your address is used only for ExploreX updates.",
}


ABOUT = {
    "eyebrow": "About ExploreX",
    "title": "Travel planning can be useful without pretending to be a booking provider.",
    "description": "ExploreX combines live place discovery, curated public routes and private AI-assisted planning. We clearly separate inspiration from live inventory and transactions.",
    "heroImages": [PEOPLE_IMAGE, LANDSCAPE_IMAGE],
    "purposeEyebrow": "Our product principles",
    "purposeTitle": "Useful data, honest capabilities and a workspace that belongs to the traveller.",
    "purposeDescription": "Guests can explore public information. Personal data appears only after a user creates it and is stored with that user’s account.",
    "principles": [
        {"title": "Live where it matters", "description": "Places and attractions come from configured providers rather than fabricated inventory."},
        {"title": "Clear boundaries", "description": "ExploreX does not claim a reservation is complete until a contracted booking provider confirms it."},
        {"title": "Private by default", "description": "New accounts start empty; favourites, searches and trips grow only through the user’s actions."},
    ],
    "teamEyebrow": "How it is built",
    "teamTitle": "A provider-backed travel platform.",
    "teamDescription": "The API coordinates Google Places, Tavily, a locally hosted Llama model, PostgreSQL and Redis behind one typed frontend.",
    "teamImage": LANDSCAPE_IMAGE,
    "stats": [],
    "reasonsEyebrow": "What ExploreX supports today",
    "reasonsTitle": "A focused set of real capabilities.",
    "reasons": ["Explore destinations and attractions", "Create research-backed itineraries", "Save favourites and trips to a private account", "Browse maintained public routes and journal guides"],
}


ITINERARIES = [
    itinerary(
        "japan-city-and-craft",
        "Japan: city, craft and calm",
        "A balanced first route through Tokyo, Hakone and Kyoto, with early starts and room for unplanned neighbourhood walks.",
        "Tokyo → Hakone → Kyoto",
        JAPAN_IMAGE,
        ["Culture", "Food", "Rail"],
        2380,
        [
            day(1, "Tokyo foundations", "Tokyo", [activity("09:00", "Meiji Shrine and Yoyogi", "Begin outdoors before moving into the city.", "Meiji Shrine Tokyo"), activity("13:00", "Aoyama and Omotesando", "Walk architecture, galleries and small shops.", "Omotesando Tokyo"), activity("18:00", "Shinjuku food streets", "Choose a compact evening food route.", "Shinjuku Tokyo")]),
            day(2, "Old Tokyo and contemporary art", "Tokyo", [activity("08:00", "Asakusa before peak hours", "See Sensō-ji and the surrounding lanes early.", "Sensoji Tokyo"), activity("12:00", "Kiyosumi lunch and gardens", "Slow the pace around eastern Tokyo.", "Kiyosumi Gardens Tokyo"), activity("16:00", "Modern art stop", "Reserve timed entry directly with the venue.", "Tokyo modern art museum")]),
            day(3, "Mountain transition", "Hakone", [activity("09:00", "Rail to Hakone", "Travel light and leave large luggage forwarded or stored.", "Hakone Yumoto Station"), activity("12:30", "Open-air museum", "Allow a relaxed afternoon for sculpture and views.", "Hakone Open-Air Museum"), activity("17:00", "Ryokan evening", "Settle in before dinner and bathing hours.", "Hakone ryokan")]),
            day(4, "Kyoto arrival", "Kyoto", [activity("09:00", "Continue to Kyoto", "Use the morning for the intercity transfer.", "Kyoto Station"), activity("14:00", "Higashiyama orientation walk", "Walk downhill through preserved streets.", "Higashiyama Kyoto"), activity("18:30", "Gion evening", "Keep the evening quiet and respectful in residential lanes.", "Gion Kyoto")]),
            day(5, "Northern temples and craft", "Kyoto", [activity("08:00", "Kinkaku-ji opening", "Arrive near opening time.", "Kinkakuji Kyoto"), activity("11:00", "Daitoku-ji area", "Choose one or two sub-temples rather than rushing.", "Daitokuji Kyoto"), activity("15:00", "Traditional craft workshop", "Book directly with a verified studio.", "Kyoto craft workshop")]),
        ],
    ),
    itinerary(
        "italy-rome-to-florence",
        "Italy: Rome to Florence slowly",
        "Five days split between Rome and Florence, prioritising walkable neighbourhoods, art reservations and unhurried meals.",
        "Rome → Florence",
        ITALY_IMAGE,
        ["History", "Food", "Art"],
        2140,
        [
            day(1, "Ancient Rome orientation", "Rome", [activity("08:30", "Colosseum area", "Use an official timed ticket and start early.", "Colosseum Rome"), activity("13:00", "Monti lunch", "Pause in a compact neighbourhood close to the archaeological area.", "Monti Rome"), activity("17:00", "Capitoline viewpoints", "Finish with an elevated overview of the Forum.", "Capitoline Hill Rome")]),
            day(2, "Markets and neighbourhood Rome", "Rome", [activity("08:00", "Campo de' Fiori area", "See the centre before the busiest hours.", "Campo de Fiori Rome"), activity("12:00", "Trastevere on foot", "Cross the river and choose a local lunch.", "Trastevere Rome"), activity("16:00", "Villa Borghese", "Reserve the gallery separately if art is a priority.", "Villa Borghese Rome")]),
            day(3, "Train to Florence", "Florence", [activity("09:00", "High-speed rail", "Book a direct morning service.", "Roma Termini"), activity("12:30", "Central market lunch", "Keep arrival day flexible.", "Mercato Centrale Florence"), activity("17:00", "Oltrarno walk", "Explore workshops south of the river.", "Oltrarno Florence")]),
            day(4, "Renaissance essentials", "Florence", [activity("08:15", "Accademia timed entry", "Use the first available reservation window.", "Accademia Gallery Florence"), activity("11:00", "Duomo district", "Walk the exterior complex and choose a single climb.", "Florence Cathedral"), activity("16:00", "Arno and Santa Croce", "Leave time for streets between the major sights.", "Santa Croce Florence")]),
            day(5, "Tuscan perspective", "Florence", [activity("09:00", "Fiesole morning", "Take a short local bus for views over Florence.", "Fiesole Italy"), activity("14:00", "Final museum or garden", "Choose based on weather and energy.", "Boboli Gardens Florence"), activity("19:00", "Neighbourhood dinner", "Reserve directly with the restaurant.", "Florence restaurants")]),
        ],
    ),
    itinerary(
        "south-africa-cape-and-coast",
        "South Africa: Cape and coast",
        "A six-day Cape Town base with peninsula landscapes, local food and a measured Winelands day.",
        "Cape Town → Cape Peninsula → Winelands",
        SOUTH_AFRICA_IMAGE,
        ["Landscape", "Food", "Wildlife"],
        2260,
        [
            day(1, "Cape Town arrival", "Cape Town", [activity("11:00", "Waterfront orientation", "Keep arrival day low pressure.", "V&A Waterfront Cape Town"), activity("16:00", "Sea Point promenade", "Walk near sunset if conditions are suitable.", "Sea Point Promenade"), activity("19:00", "Cape Town dinner", "Choose a restaurant with current local reviews.", "Cape Town restaurants")]),
            day(2, "Mountain and city", "Cape Town", [activity("08:00", "Table Mountain weather check", "Go only when the official cableway and conditions are suitable.", "Table Mountain Aerial Cableway"), activity("13:00", "Company's Garden", "Return to the city centre for a slower afternoon.", "Company's Garden Cape Town"), activity("16:00", "District Six context", "Visit a museum or take a responsible guided walk.", "District Six Museum")]),
            day(3, "Cape Peninsula", "Cape Peninsula", [activity("08:00", "Atlantic coast drive", "Allow a full day and confirm road conditions.", "Chapman's Peak Drive"), activity("12:00", "Cape Point", "Walk one of the marked routes.", "Cape Point South Africa"), activity("15:30", "Penguin viewing", "Use the managed boardwalk and keep distance from wildlife.", "Boulders Beach Penguin Colony")]),
            day(4, "Food and neighbourhoods", "Cape Town", [activity("09:00", "Local market", "Choose a market operating on the current day.", "Cape Town food market"), activity("13:00", "Bo-Kaap context", "Visit respectfully and avoid treating residential streets as a photo set.", "Bo-Kaap Cape Town"), activity("17:00", "Camps Bay sunset", "Check wind and weather before travelling across town.", "Camps Bay")]),
            day(5, "Winelands day", "Stellenbosch", [activity("09:00", "Transfer to Stellenbosch", "Use a driver or organised transport if tasting.", "Stellenbosch"), activity("11:00", "One estate visit", "Choose quality over the number of stops.", "Stellenbosch wine estate"), activity("15:00", "Historic centre walk", "Spend time in town before returning.", "Stellenbosch town centre")]),
            day(6, "Flexible final morning", "Cape Town", [activity("09:00", "Kirstenbosch gardens", "A weather-flexible final outing.", "Kirstenbosch National Botanical Garden"), activity("13:00", "Departure buffer", "Leave generous time for airport traffic.", "Cape Town International Airport")]),
        ],
    ),
]


JOURNAL = [
    {
        "id": "journal:kyoto-early-hours", "slug": "kyoto-in-the-early-hours", "title": "Kyoto in the early hours", "category": "Field notes", "image": JAPAN_IMAGE,
        "excerpt": "A practical way to experience popular temple districts with more calm and less crowding.", "readTime": "6 min read", "publishedAt": "2026-08-12T00:00:00Z",
        "sections": [
            {"paragraphs": ["Kyoto rewards an early start, especially in districts where narrow streets and temple approaches become busy later in the morning. Choose one area, arrive near opening time and resist the urge to cross the city for a checklist of landmarks."]},
            {"heading": "Build the day around one district", "paragraphs": ["Higashiyama, Arashiyama and northern Kyoto each deserve their own half-day. Group nearby places, use public transport outside peak periods and leave one unscheduled hour for a garden, café or side street."], "quote": "A useful itinerary protects time for attention, not just attractions."},
            {"heading": "Check current access", "paragraphs": ["Opening hours, reservation systems and local rules change. Confirm them with each venue before travelling, and treat residential lanes as neighbourhoods rather than exhibits."]},
        ],
    },
    {
        "id": "journal:slow-city-break", "slug": "how-to-plan-a-slower-city-break", "title": "How to plan a slower city break", "category": "Planning", "image": ITALY_IMAGE,
        "excerpt": "A repeatable framework for seeing a city without turning every day into a transfer.", "readTime": "5 min read", "publishedAt": "2026-08-08T00:00:00Z",
        "sections": [
            {"paragraphs": ["Start with geography rather than a list of famous places. Pick a compact base, identify two or three neighbourhood clusters and give each cluster enough time to be experienced on foot."]},
            {"heading": "Use anchors, not a minute-by-minute schedule", "paragraphs": ["One timed reservation can anchor a morning or afternoon. Around it, keep meals and walks flexible so delays or discoveries do not feel like failures."], "quote": "The best plan removes friction while leaving room for curiosity."},
            {"heading": "Protect the final day", "paragraphs": ["Avoid a distant day trip immediately before departure. A nearby garden, market or museum gives you something worthwhile to do without creating transport risk."]},
        ],
    },
    {
        "id": "journal:place-data", "slug": "what-live-place-data-can-and-cannot-tell-you", "title": "What live place data can—and cannot—tell you", "category": "Product guide", "image": LANDSCAPE_IMAGE,
        "excerpt": "Ratings and opening information are useful signals, but they are not a substitute for context.", "readTime": "4 min read", "publishedAt": "2026-08-03T00:00:00Z",
        "sections": [
            {"paragraphs": ["Place data is good for discovery, location, categories and broad popularity. It helps compare options and build a shortlist, especially when the results are current and traceable to a provider."]},
            {"heading": "Treat estimates as estimates", "paragraphs": ["A place listing is not live ticket inventory. Prices, admission, availability and seasonal access should be confirmed with the venue or a contracted booking provider before purchase."]},
            {"heading": "Use judgement alongside data", "paragraphs": ["The right choice depends on pace, mobility, weather and the rest of the route. A lower-profile option near your other plans can be more valuable than a highly rated place across the city."]},
        ],
    },
]


def upgrade() -> None:
    op.create_table(
        "newsletter_subscribers",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("email", sa.String(320), nullable=False),
        sa.Column("status", sa.String(30), server_default="active", nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_newsletter_subscribers"),
        sa.UniqueConstraint("email", name="uq_newsletter_subscribers_email"),
    )
    op.create_index("ix_newsletter_subscribers_email", "newsletter_subscribers", ["email"])
    op.create_index("ix_newsletter_subscribers_status", "newsletter_subscribers", ["status"])

    content = sa.table(
        "content_blocks",
        sa.column("id", postgresql.UUID(as_uuid=True)),
        sa.column("scope", sa.String()),
        sa.column("key", sa.String()),
        sa.column("locale", sa.String()),
        sa.column("value", postgresql.JSONB()),
        sa.column("published", sa.Boolean()),
        sa.column("created_at", sa.DateTime(timezone=True)),
        sa.column("updated_at", sa.DateTime(timezone=True)),
    )
    now = datetime.now(UTC)
    rows = [
        {"id": uuid4(), "scope": "site", "key": "default", "locale": "en", "value": SITE, "published": True, "created_at": now, "updated_at": now},
        {"id": uuid4(), "scope": "home", "key": "default", "locale": "en", "value": HOME, "published": True, "created_at": now, "updated_at": now},
        {"id": uuid4(), "scope": "newsletter", "key": "default", "locale": "en", "value": NEWSLETTER, "published": True, "created_at": now, "updated_at": now},
        {"id": uuid4(), "scope": "about", "key": "default", "locale": "en", "value": ABOUT, "published": True, "created_at": now, "updated_at": now},
    ]
    rows.extend({"id": uuid4(), "scope": "itinerary", "key": item["slug"], "locale": "en", "value": item, "published": True, "created_at": now, "updated_at": now} for item in ITINERARIES)
    rows.extend({"id": uuid4(), "scope": "journal", "key": item["slug"], "locale": "en", "value": item, "published": True, "created_at": now, "updated_at": now} for item in JOURNAL)
    op.bulk_insert(content, rows)


def downgrade() -> None:
    op.execute("DELETE FROM content_blocks WHERE scope IN ('site', 'home', 'newsletter', 'about', 'itinerary', 'journal')")
    op.drop_table("newsletter_subscribers")


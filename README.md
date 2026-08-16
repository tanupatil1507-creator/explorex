# ExploreX

ExploreX is a full-stack travel discovery and itinerary-planning application. It combines live Google Places discovery, database-managed editorial content, Tavily research, and a locally hosted Llama model. Guests can explore the public catalog without an account; a newly registered user starts with an empty private workspace that grows only through that user's searches, favorites, and saved trips.

> **Current status:** the product flows and local production-style stack are implemented and working. The application is **not yet ready for an unrestricted public production launch**. The remaining security, provider-compliance, operations, email, administration, and commerce work is documented in [Production readiness](#production-readiness).

## Contents

- [What works today](#what-works-today)
- [Guest and account behavior](#guest-and-account-behavior)
- [What “dynamic” means in ExploreX](#what-dynamic-means-in-explorex)
- [Architecture](#architecture)
- [How the main flows work](#how-the-main-flows-work)
- [Technology stack](#technology-stack)
- [Repository structure](#repository-structure)
- [Database model](#database-model)
- [API reference](#api-reference)
- [Run the application](#run-the-application)
- [Configuration](#configuration)
- [Testing and verification](#testing-and-verification)
- [Security already implemented](#security-already-implemented)
- [Production readiness](#production-readiness)
- [Development guidelines](#development-guidelines)
- [Troubleshooting](#troubleshooting)

## What works today

### Public and guest experience

- Database-managed navigation, footer, home-page sections, About content, newsletter copy, featured-destination queries, and curated itineraries.
- Live destination discovery from Google Places, including place IDs, names, addresses, coordinates, categories, photos, ratings when available, and review counts when available.
- Live hotel and experience discovery through the backend Google Places adapter.
- A curated guest catalog. The initial database migrations publish eight featured destination queries and three itineraries; these are runtime database records, not imported UI arrays.
- Curated itinerary list and detail pages that are available without logging in.
- A separate nearby section that can use browser location or a typed city to discover live places, attractions, and hotels.
- Destination-aware “Create a trip” actions that prefill a complete prompt and automatically start Llama itinerary generation.
- Chat-style itinerary CTAs on the itinerary list, detail, and empty workspace pages.
- Tavily-backed travel research plus Google Places enrichment for attractions, hotels, and experiences before structured itinerary generation through Llama running in Ollama.
- A real newsletter subscription endpoint that stores normalized subscriptions in PostgreSQL.
- Honest empty and unavailable states. The UI does not fabricate prices, ratings, testimonials, bookings, weather, or inventory.

### Authenticated experience

- Registration, login, current-session lookup, and logout.
- A genuinely empty first-login state.
- Per-user destination, hotel, and experience favorites.
- Per-user recent search history.
- Per-user saved curated and AI-generated trips.
- Database-backed booking display for supplier-created booking records.
- Cross-device account hydration: the app reloads the user, favorites, trips, searches, and bookings from the API at startup.
- A locally persisted visual theme preference. Account records themselves are not persisted in browser storage.

### Backend and infrastructure

- Versioned FastAPI API under `/api/v1` with Pydantic request and response contracts.
- Async SQLAlchemy/PostgreSQL persistence with seven Alembic migrations.
- Redis JSON caching for catalog/provider responses.
- Typed adapters for Google Places, Tavily, and Ollama.
- Same-origin API proxy through Nginx, keeping provider credentials out of the browser.
- Docker Compose services for the web application, API, PostgreSQL, Redis, Ollama, and initial model download.
- Container health checks, dependency-aware startup, request IDs, typed provider errors, and graceful resource cleanup.
- No `src/mocks` directory and no mock API fallback.

## Guest and account behavior

| Capability | Guest | Signed-in user |
| --- | --- | --- |
| Browse home, destinations, experiences, itineraries, nearby discovery, and About | Yes | Yes |
| Search Google-backed hotels and experiences | Yes | Yes |
| Generate an AI itinerary | Yes | Yes |
| Subscribe to the newsletter | Yes | Yes |
| Save a favorite | Sign-in prompt | Stored under the user ID |
| Save a curated or generated trip | Sign-in prompt | Stored under the user ID |
| Recent search history | Not persisted | Stored under the user ID |
| View private workspace | Sign-in/empty prompt | Own trips and wishlist only |
| View bookings | Sign-in prompt | Supplier-created records only |

Registration does not seed demo favorites, searches, trips, or bookings. The private workspace begins empty by design.

## What “dynamic” means in ExploreX

Product records and user state come from APIs. Normal interface language—button labels, form labels, validation messages, accessibility text, and empty-state instructions—remains source-controlled because it is part of the application interface.

| Surface | Runtime source |
| --- | --- |
| Navigation, footer, home, About, newsletter | PostgreSQL `content_blocks` via `/api/v1/public/bootstrap` |
| Featured destination selection | Queries stored in `content_blocks`, resolved through Google Places |
| Destination, hotel, and experience records | Google Places via FastAPI and Redis |
| Nearby places, attractions, and hotels | Google Places location-biased search via FastAPI and Redis |
| Curated itineraries | PostgreSQL `content_blocks` |
| Newsletter consent | PostgreSQL `newsletter_subscribers` |
| Authentication and sessions | PostgreSQL `users` and `user_sessions` |
| Favorites, searches, trips, bookings | User-scoped PostgreSQL tables |
| Generated plans | Tavily research + Google Places grounding + Ollama/Llama structured output |
| Theme | Browser `localStorage`, limited to the theme value |

The initial public catalog is inserted by Alembic migration so a fresh installation is useful immediately. After insertion, it is read from PostgreSQL. An authenticated admin/CMS interface for editing and publishing those records is still pending.

## Architecture

```mermaid
flowchart LR
    U["Browser"] --> N["Nginx web container"]
    N --> R["React static application"]
    N -->|"/api/v1/*"| A["FastAPI"]
    A --> P[("PostgreSQL")]
    A --> C[("Redis cache")]
    A --> G["Google Places"]
    A --> T["Tavily"]
    A --> O["Ollama / Llama"]
    O -.->|"one-time model pull"| OR["Ollama registry"]

    subgraph public_network["Frontend network"]
        N
        A
    end

    subgraph private_network["Internal backend network"]
        P
        C
        O
    end
```

### Component responsibilities

| Component | Responsibility |
| --- | --- |
| React | Routes, forms, loading/error/empty states, and typed presentation |
| `http.ts` | Same-origin fetch wrapper, cookies, CSRF header, and normalized API errors |
| Frontend service modules | Zod validation and conversion from API responses to UI types |
| Nginx | Static file serving, SPA route fallback, compression, security headers, and `/api` proxying |
| FastAPI | Validation, authentication, authorization, provider orchestration, and public/user APIs |
| PostgreSQL | Durable content, users, sessions, favorites, searches, trips, newsletter subscriptions, bookings, and audit schema |
| Redis | Short-lived provider/catalog JSON cache |
| Google Places | Place discovery and place photos |
| Tavily | Current web research and citations used by the planner |
| Ollama/Llama | Structured itinerary generation inside the private Docker network |

The web browser never receives Google, Tavily, database, Redis, or Ollama credentials. Nginx exposes the application on port `8088`; backend services remain on Docker networks. Ollama has a separate un-published egress network so the one-shot loader can resolve and download the configured model without publishing port `11434`.

## How the main flows work

### Application startup

1. React loads the public bootstrap payload for site-wide content.
2. The app calls `/auth/me` and the user collection endpoints using the secure session cookie.
3. If the session is valid, Zustand is hydrated with server records. Accounts without an avatar use a rendered profile icon rather than a broken image.
4. If no session exists, the account state is cleared and the public app remains usable.
5. Only the `light` or `warm` theme is persisted in `localStorage`.

### Place discovery

1. A public-content record supplies the featured city queries, or the user enters a search query.
2. React calls the typed catalog service.
3. FastAPI checks Redis using a namespaced request hash.
4. On a cache miss, the Google Places adapter requests provider data using a server-side field mask.
5. The backend filters and normalizes provider records into the stable ExploreX schema.
6. The frontend validates the JSON with Zod before rendering it.
7. Missing provider values are omitted rather than replaced with invented data.

### AI itinerary generation

1. The traveler enters a prompt of 10–2,000 characters and can include origin, dates, travelers, and currency.
2. FastAPI concurrently requests general destination evidence and current numeric price ranges from Tavily, plus relevant attractions, hotels/stay areas, and experiences from Google Places.
3. The backend compacts and caches the Google candidates, then combines them with current travel and price evidence into a bounded grounding context.
4. Research snippets and place candidates are treated as untrusted data and passed to Ollama with a structured itinerary draft schema.
5. The backend derives the requested duration and constrains the schema to exactly that number of days.
6. Llama returns JSON, which Pydantic validates as a `PlannerDraft`.
7. The backend creates the ID, model metadata, currency, and citations directly; only Tavily-returned sources are attached.
8. The backend recalculates research-informed budget components as unit price × trip-derived quantity, removes invented origin-flight costs, and calculates the displayed per-person estimate from the exact component sum.
9. The plan is returned to the browser. Saving it requires a signed-in account and CSRF validation.

Destination and itinerary CTAs pass a contextual prompt through the planner URL. The planner displays that prompt as the user's first chat message and automatically runs the Tavily + Llama generation flow once.

### Nearby discovery

1. The traveler explicitly chooses browser location or enters a city/neighbourhood.
2. Coordinates are sent only after the traveler presses “Use my location.”
3. FastAPI sends three Google Places Text Search requests for general places, attractions, and hotels.
4. Coordinate searches use a circular location bias and distance ranking where supported.
5. Results are normalized, cached briefly in Redis, validated with Zod, and shown in separate tabs.

Generated budgets are planning estimates, not quotes. They do not imply live availability or a confirmed reservation.

### Authentication and mutation flow

1. Registration hashes the password with a unique salt and creates an empty user record.
2. Login or registration creates a random opaque session token and a separate CSRF token.
3. Only a SHA-256 hash of each token is stored in PostgreSQL.
4. The session token is sent in an HTTP-only, `SameSite=Strict` cookie.
5. State-changing account requests must also echo the readable CSRF cookie in `X-CSRF-Token`.
6. The backend scopes favorites, trips, searches, and bookings to the authenticated user ID.
7. Logout revokes the database session and removes both cookies.

### Saving a favorite or trip

The UI updates optimistically, calls the user API, and rolls back the local change if the request fails. Guests receive a sign-in prompt. The server enforces a unique favorite per user/resource and a unique saved trip per user/source ID.

## Technology stack

### Frontend

- React 19 and React Router 7
- TypeScript 5.9
- Vite 7
- Tailwind CSS 4
- Zustand 5
- Zod 4
- React Hook Form
- Framer Motion and Lucide icons

### Backend

- Python 3.13
- FastAPI 0.116
- Pydantic 2 and `pydantic-settings`
- SQLAlchemy 2 async + `asyncpg`
- Alembic
- HTTPX
- Redis async client
- Tenacity retry policies
- ORJSON responses

### Runtime

- Nginx 1.27
- PostgreSQL 17
- Redis 8
- Ollama 0.11 with configurable Llama model
- Docker Compose

## Repository structure

```text
explorex/
├── backend/
│   ├── alembic/                 Database migrations and public-content seed
│   ├── app/
│   │   ├── api/                 Public, catalog, planner, auth, and user routes
│   │   ├── core/                Configuration, errors, logging, and security
│   │   ├── db/                  Async engine, sessions, and SQLAlchemy models
│   │   ├── providers/           Google Places, Tavily, and Ollama adapters
│   │   ├── schemas/             Pydantic API contracts
│   │   ├── services/            Catalog, planner, identity, content, and cache logic
│   │   └── main.py              FastAPI application and middleware
│   ├── tests/                   Account lifecycle smoke test
│   ├── Dockerfile
│   └── requirements.txt
├── docs/
│   └── BACKEND_PLAN.md          Detailed delivery phases and launch gates
├── src/
│   ├── app/                     Root application composition
│   ├── components/              Shared cards, forms, navigation, and UI elements
│   ├── contexts/                Public content loading context
│   ├── features/                Feature pages grouped by product area
│   ├── routes/                  Lazy-loaded React route table
│   ├── services/                HTTP, public content, travel, and user clients
│   ├── store/                   Account hydration, optimistic state, and theme
│   ├── styles/                  Global design system
│   └── types/                   Shared frontend entity contracts
├── docker-compose.yml
├── Dockerfile                   Frontend build and Nginx runtime
├── nginx.conf
├── package.json
└── .env.example
```

## Database model

| Table | Purpose | Current usage |
| --- | --- | --- |
| `users` | Identity, profile, verification, and active state | Active |
| `user_sessions` | Hashed opaque sessions, CSRF hashes, expiry, and revocation | Active |
| `favorites` | User-scoped provider snapshots | Active |
| `search_history` | User-scoped recent search inputs | Active |
| `trips` | Versioned itinerary JSON and citations | Active; editing/version history UI pending |
| `content_blocks` | Published public content by scope/key/locale | Active; admin editor pending |
| `newsletter_subscribers` | Normalized subscriber and status | Active; confirmation/unsubscribe email pending |
| `bookings` | Supplier references and immutable display snapshot | Read path implemented; booking creation pending supplier integration |
| `audit_events` | Actor/action/target audit schema | Schema exists; comprehensive event emission and viewer pending |

Alembic migrations run automatically when the API container starts. The current migration head is `20260816_0007`.

## API reference

All application endpoints use the `/api/v1` prefix. Interactive FastAPI docs are available at `/docs` and `/redoc` in non-production environments and disabled when `ENVIRONMENT=production`.

### Health and provider-backed catalog

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health/live` | Process liveness |
| `GET` | `/health/ready` | PostgreSQL and Redis dependency state |
| `GET` | `/catalog/destinations` | Search normalized destination localities |
| `GET` | `/catalog/destinations/{slug}` | Resolve a destination by provider-backed slug |
| `GET` | `/catalog/experiences` | Search attractions and experiences |
| `GET` | `/catalog/hotels` | Search hotels by location |
| `GET` | `/catalog/locations` | Location autocomplete |
| `GET` | `/catalog/nearby` | Location- or query-biased nearby places, attractions, and hotels |
| `GET` | `/catalog/photos/{name}` | Server-side Google photo proxy |
| `GET` | `/search` | Normalized hotel or experience search |
| `POST` | `/planner/generate` | Tavily + Ollama itinerary generation |

`Flights` and `Cars` remain valid internal search enum values for future supplier work, but the public UI does not offer them. If requested manually, the API returns `501 capability_unavailable` instead of fabricated results.

### Public content

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/public/bootstrap` | Navigation, home, About, newsletter, and site content |
| `GET` | `/public/itineraries` | Published curated itinerary list |
| `GET` | `/public/itineraries/{slug}` | Published curated itinerary detail |
| `POST` | `/public/newsletter/subscriptions` | Create or reactivate a subscription |

### Identity and user data

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/auth/register` | Register and start a session |
| `POST` | `/auth/login` | Verify credentials and start a session |
| `GET` | `/auth/me` | Return the current user |
| `POST` | `/auth/logout` | Revoke the current session |
| `GET` | `/users/me/favorites` | List the user's favorites |
| `PUT` | `/users/me/favorites` | Upsert a favorite snapshot |
| `DELETE` | `/users/me/favorites/{type}/{externalId}` | Remove a favorite |
| `GET` | `/users/me/trips` | List saved trips |
| `PUT` | `/users/me/trips` | Create or update a saved trip |
| `GET` | `/users/me/searches` | List recent searches |
| `POST` | `/users/me/searches` | Record a recent search |
| `GET` | `/users/me/bookings` | List supplier-created bookings |

All state-changing authenticated endpoints require the `X-CSRF-Token` header. There is intentionally no client-facing booking creation endpoint yet.

### Provider error contract

| HTTP status | Code | Meaning |
| --- | --- | --- |
| `501` | `capability_unavailable` | ExploreX does not currently implement that supplier capability |
| `502` | `provider_error` | A configured upstream provider failed; retry may succeed |
| `503` | `provider_not_configured` | A required provider key or service is missing |

Responses also include `X-Request-ID` for correlation.

## Run the application

### Requirements

- Docker Desktop with Docker Compose
- A Google Places API key with the required Places API enabled
- A Tavily API key
- Enough disk/RAM for the selected Ollama model

### Start the complete stack

1. Create the local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

2. Set at least these values in `.env`:

   ```dotenv
   GOOGLE_PLACES_API_KEY=your-key
   TAVILY_API_KEY=your-key
   POSTGRES_PASSWORD=use-a-long-random-local-password
   ```

3. Build and start the services:

   ```powershell
   docker compose up --build -d
   ```

4. Wait for the model download on the first run, then inspect service state:

   ```powershell
   docker compose ps
   docker compose logs ollama-model
   docker compose logs api
   ```

5. Open [http://localhost:8088](http://localhost:8088).

The API container runs `alembic upgrade head` before starting Uvicorn. PostgreSQL, Redis, and Ollama data use named Docker volumes and survive container recreation.

### Stop the stack

```powershell
docker compose down
```

This stops containers without deleting named volumes. Do not add `--volumes` unless you explicitly intend to erase local database, Redis, and Ollama data.

### Rebuild after code changes

```powershell
docker compose build api web
docker compose up -d api web
```

### Inspect migration and health state

```powershell
docker compose exec -T api alembic current
Invoke-RestMethod http://localhost:8088/api/v1/health/live
Invoke-RestMethod http://localhost:8088/api/v1/health/ready
```

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api/v1` | Browser API prefix |
| `ENVIRONMENT` | `development` | `development`, `test`, `staging`, or `production` behavior |
| `CORS_ORIGINS` | Local Vite and Docker origins | Comma-separated credentialed origins |
| `TRUSTED_HOSTS` | Local and Compose service hosts | FastAPI trusted-host allowlist |
| `GOOGLE_PLACES_API_KEY` | Empty | Google Places server credential |
| `TAVILY_API_KEY` | Empty | Tavily server credential |
| `OLLAMA_MODEL` | `llama3.2:1b` | CPU-friendly default model pulled and used for planning; use a larger model on GPU-backed deployments |
| `OLLAMA_TIMEOUT_SECONDS` | `180` | LLM generation timeout, including cold model starts |
| `POSTGRES_PASSWORD` | Local fallback in Compose | PostgreSQL application password |

Backend settings also support `LOG_LEVEL`, `SESSION_TTL_DAYS`, `PROVIDER_TIMEOUT_SECONDS`, `CATALOG_CACHE_SECONDS`, `REDIS_URL`, `DATABASE_URL`, and provider base URLs. Production secrets must come from the deployment platform's secret manager rather than a committed `.env` file.

## Testing and verification

### Available repository checks

```powershell
npm run lint
npm run build
docker compose build api web
docker compose exec -T api alembic current
```

`backend/tests/user_lifecycle_smoke.py` exercises registration, an empty first-login state, CSRF-protected favorites/search/trip persistence, a returning login, logout, and cleanup. It is currently a manual smoke test, not a complete automated test suite.

### Most recent verified release baseline

- TypeScript project compilation passed.
- ESLint passed with zero warnings.
- Production frontend and backend Docker builds passed.
- API, web, PostgreSQL, Redis, and Ollama containers were healthy.
- Alembic reported migration `20260816_0007 (head)` after the connected-discovery update.
- Public API returned the expected database content and no fabricated testimonials.
- A fresh account returned zero favorites, trips, searches, and bookings.
- Saving and restoring a user trip succeeded.
- Rendered browser QA found eight real featured cities, no broken images, no fake `0.0` ratings, and no horizontal overflow.
- Journal navigation/routes were removed; nearby tabs, contextual itinerary prompts, automatic planner handoff, and the profile-icon fallback were added.
- A browser-triggered prompt rendered a real Llama itinerary with an exact-duration day plan and Tavily citations; no mock response was used.
- The five-day Rome → Florence customization flow completed in-browser on the CPU-friendly `llama3.2:1b` default without a provider timeout.
- The five-day Rome → Florence plan was live-verified at `$1,677.50` per person: four researched hotel nights, five food and local-transit days, one route transfer, five attraction days, and a 10% contingency, with the displayed total exactly matching its components.

This baseline is useful evidence, but it is not a substitute for CI, security testing, load testing, or production monitoring.

## Security already implemented

- Passwords are salted and hashed with Python `scrypt`; plaintext passwords are never stored.
- Opaque session and CSRF tokens use cryptographically secure random values.
- Only token hashes are stored in PostgreSQL.
- Session cookies are HTTP-only and `SameSite=Strict`; the `Secure` flag is enabled in production mode.
- Authenticated mutations require double-submit CSRF validation against the session record.
- Logout revokes the server-side session.
- Provider credentials remain server-side.
- Google photo requests authenticate with a server-side header so API keys are not written into upstream request URLs or HTTP logs.
- Pydantic validates request sizes and structures.
- Trusted-host and explicit credentialed-CORS middleware are configured.
- Responses include request IDs and `nosniff`, referrer, and browser-permission headers.
- Provider failures use explicit, non-fabricated error responses.
- FastAPI documentation is disabled in production mode.

These controls are a foundation, not a completed security review. In particular, the current `scrypt` parameters are `N=2^14, r=8, p=1`; the current [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) lists stronger parameter combinations. Password hashing must be benchmarked and upgraded before launch, with migration-on-login for existing hashes.

## Production readiness

### Completed

- Real provider-backed discovery with no mock inventory fallback.
- Database-backed public content and per-user data.
- Opaque revocable sessions and CSRF-protected authenticated mutations.
- Typed frontend/backend boundaries.
- Database migrations and persistent container volumes.
- Redis catalog caching.
- Docker health checks and same-origin reverse proxy.
- Honest capability errors and hidden unsupported commerce controls.
- Basic request correlation and security headers.
- Local production-style builds and smoke verification.

### P0 — required before any public launch

- **Google Places compliance:** add required Google/third-party attribution, review photo attribution, caching, storage, and refresh behavior, and publish compliant Terms of Use and Privacy Policy. Follow the current [Google Places policies and attribution requirements](https://developers.google.com/maps/documentation/places/web-service/policies).
- **Authentication hardening:** upgrade password hashing parameters or migrate to appropriately configured Argon2id; add login/registration rate limits, credential-stuffing defenses, session rotation/management, and security-event logging.
- **Account lifecycle:** implement verified email, expiring password-reset links, account deletion, data export, consent history, and session/device management.
- **Deployment security:** terminate TLS, add HSTS and a reviewed Content Security Policy, use a secret manager, rotate provider/database credentials, restrict egress/ingress, and run containers with production resource limits.
- **Readiness correctness:** return a failing HTTP status when mandatory dependencies are unavailable so the orchestrator can remove an unhealthy instance from service.
- **Automated testing:** add backend unit/integration/contract tests, frontend component tests, end-to-end browser tests, migration tests, authorization/isolation tests, and provider-adapter fixtures.
- **CI/CD security gates:** lint, type-check, test, build, migrate, dependency scan, container scan, secret scan, and generate an SBOM on every release.
- **Operations:** structured production logs, metrics, distributed traces, dashboards, alerting, error tracking, SLOs, runbooks, and an on-call owner. OpenTelemetry supports the required trace/metric/log signals; see the [official documentation](https://opentelemetry.io/docs/).
- **Data protection:** encrypted backups, tested point-in-time recovery, restore drills, retention/deletion rules, least-privilege database roles, and disaster-recovery objectives.
- **Security verification:** threat model the system and verify it against the current [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) before launch.
- **Legal and privacy:** privacy policy, terms, cookie/session disclosure, newsletter consent/unsubscribe workflow, data-processing agreements, regional privacy review, and provider-license review.

### P1 — required for a complete operated product

- Build an authenticated, role-based admin/CMS interface for public content, publishing, featured queries, and newsletter operations.
- Add background workers and a queue for email, provider refreshes, itinerary generation, retries, scheduled cleanup, and dead-letter handling.
- Add verified newsletter confirmation, unsubscribe, suppression, and deliverability monitoring.
- Support editable itinerary revisions, version history, notes, collaboration, and safe conflict handling.
- Add profile/preferences editing, localization, accessibility regression tests, and timezone/currency policies.
- Add provider quota tracking, budget alerts, circuit breakers, cache stampede protection, and explicit degraded-mode UX.
- Define CDN/WAF, multi-environment configuration, staging promotion, canary/blue-green rollout, and automatic rollback.
- Remove or protect production source maps.

### P2 — commerce, only after supplier contracts exist

- Contract a live inventory supplier for each supported vertical; Google Places, Tavily, and Llama are not booking systems.
- Add quote expiration, availability revalidation, idempotent booking commands, and supplier reconciliation.
- Integrate a payment provider with signed webhooks, idempotency, refund/cancellation rules, and ledger/audit controls.
- Build confirmation email, support tooling, failure recovery, dispute handling, and immutable commerce audit events.
- Complete applicable PCI, tax, consumer-protection, and travel-industry reviews.

Until P2 is implemented, ExploreX is a discovery and planning product. The `bookings` table and read endpoint are schema groundwork; the app does not claim to complete reservations.

## Development guidelines

- Preserve the provider/service/API boundary; React components should not call Google, Tavily, or Ollama directly.
- Validate unknown API JSON with Zod before it reaches UI components.
- Keep durable account state in PostgreSQL. Use Zustand for hydrated view state and device preferences, not as the source of truth.
- Never add fabricated fallback results, availability, reviews, prices, bookings, or testimonials.
- Hide unsupported controls until a real backend capability exists.
- Add schema changes through a new Alembic revision; do not edit an already-applied migration.
- Keep secrets out of source control and browser bundles.
- Preserve user isolation in every query and add an authorization test with each new user-owned resource.
- Run lint, build, migrations, API smoke checks, and browser QA before release.

### Adding public content today

Until the admin/CMS interface exists, add or update public records through a new Alembic data migration. Content is identified by `scope`, `key`, and `locale`, stored as JSONB, and shown only when `published=true`.

### Adding a provider capability

1. Implement or extend a typed adapter under `backend/app/providers`.
2. Normalize its output in a backend service.
3. Add Pydantic request/response contracts and provider error handling.
4. Add contract tests with recorded or synthetic provider fixtures that contain no secrets.
5. Expose the capability through a versioned route.
6. Add or update the Zod-validated frontend service.
7. Only then expose the UI control.

## Troubleshooting

### A provider request returns `503 provider_not_configured`

Set the required provider key in `.env`, recreate the API container, and inspect `docker compose logs api`.

### A provider request returns `502 provider_error`

Check the API log using the response `X-Request-ID`, provider quota/billing state, network access, and the provider status page. The UI intentionally does not substitute mock results.

### Ollama planning fails on the first run

The model may still be downloading. Check:

```powershell
docker compose ps
docker compose logs ollama
docker compose logs ollama-model
```

### A direct React route returns 404

Use the supplied `nginx.conf`. Its `try_files` fallback sends unknown non-asset paths to `/index.html` so React Router can resolve the URL.

### Port 8088 is already in use

Change the web host mapping in `docker-compose.yml`, for example from `8088:80` to `8090:80`, recreate the web service, and open the new port.

### Old account data appears after a frontend change

Account data is server-owned. Logging out only revokes the session; it does not delete the account records. The `explorex-store` browser key contains only the theme preference.

### Changes are not visible in Docker

The web image contains a production build snapshot. Rebuild and recreate it:

```powershell
docker compose build web
docker compose up -d web
```

## Additional planning document

See [docs/BACKEND_PLAN.md](docs/BACKEND_PLAN.md) for the phased backend roadmap and definition of production-ready release gates.

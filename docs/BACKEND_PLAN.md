# ExploreX production backend plan

## Product boundary

ExploreX will treat the React application as a presentation client. Travel content,
search results, itinerary generation, user data, and feature configuration come
from versioned APIs. UI copy that is part of the design system may remain in the
client; catalog records, prices, availability, filters, recommendations, and user
state must not.

Google Places is the source for places, hotels, attractions, photos, coordinates,
and ratings. Tavily supplies cited destination research. Ollama runs Llama inside
the private Docker network and turns validated research into structured itinerary
JSON. These providers do **not** sell or confirm flights, rental cars, hotel rooms,
or activities. Live inventory and checkout require a contracted supplier such as
Amadeus, Duffel, Travelport, Booking.com, or an equivalent regional partner.

## Target architecture

```text
Browser -> Nginx -> FastAPI -> PostgreSQL
                    |  |  |
                    |  |  +-> Redis (cache, rate limits, jobs)
                    |  +----> Google Places + Tavily
                    +-------> Ollama/Llama (private Docker network)

Worker -> Redis queue -> provider refresh, itinerary generation, email, cleanup
```

The API is stateless. PostgreSQL owns users, trips, bookings, favorites, content,
provider references, and audit records. Redis owns short-lived cache entries,
distributed locks, rate-limit counters, and background-job state. Provider calls
are isolated behind typed adapters so a supplier can be replaced without changing
React components or public API contracts.

## API modules

- `health`: liveness, readiness, and dependency status.
- `catalog`: destinations, place detail, hotels, experiences, autocomplete, and
  photo proxying without exposing the Google key.
- `search`: a normalized result envelope and explicit capability errors when no
  inventory supplier is configured.
- `planner`: research with citations, structured Llama output, validation, trip
  persistence, revisions, and export jobs.
- `identity`: email verification, login, refresh-token rotation, logout, password
  reset, OAuth account linking, and account deletion.
- `users`: profile, favorites, preferences, recent searches, and consent history.
- `trips`: itineraries, day/activity editing, notes, collaboration, and versions.
- `commerce`: quotes, bookings, payment-provider webhooks, cancellations, and
  immutable audit events. This remains disabled until certified suppliers exist.
- `content`: navigation, home-page sections, curated itineraries, testimonials,
  search configuration, and feature flags from an admin-managed store.

## Delivery phases

### Phase 1 — foundation and real discovery (implemented)

- Versioned FastAPI service with typed configuration and provider adapters.
- Google Places catalog/search and server-side photo URLs.
- Tavily + Ollama structured itinerary endpoint.
- PostgreSQL with Alembic migrations, Redis, Ollama, API, and web containers with health checks.
- A typed browser API client; search no longer imports mock datasets.
- Safe local defaults, secrets documented only by name, and provider errors that
  fail clearly rather than returning invented availability.

### Phase 2 — persistent product (core implemented)

- Implemented Alembic schema for identity, revocable sessions, trips, favorites,
  searches, bookings, newsletter consent, and content blocks.
- Implemented salted scrypt password hashing, opaque HTTP-only sessions, CSRF
  protection, logout revocation, and empty first-login account state. The current
  work factor requires a pre-launch upgrade and migration strategy.
- Implemented query-backed catalog/content screens and removed `src/mocks` and
  the mock API service.
- Implemented database-backed curated itineraries, home content, navigation,
  featured and nearby discovery, and per-user saved generated trips.
- Next: verified email links, password recovery, OAuth, account deletion,
  preference editing, itinerary revisions, and an authenticated admin/CMS editor.

The guest boundary is intentional: guests can read curated content and real place
data. Mutating a favorite or saving a trip requires login. Authenticated records
are isolated by user ID and a new account contains no synthetic history.

### Phase 3 — commerce and operations

- Contract and integrate inventory suppliers; never derive bookable prices from
  LLM or web-search output.
- Idempotent quote/booking APIs, Stripe payment intents, signed webhooks,
  reconciliation, cancellation rules, and support tooling.
- Background workers, dead-letter handling, scheduled cache refresh, and email.
- OpenTelemetry traces, structured logs, metrics, dashboards, alerts, and SLOs.

### Phase 4 — launch hardening

- Unit, contract, integration, browser, load, migration, backup-restore, and chaos
  tests in CI; dependency/container scanning and a software bill of materials.
- Google Places attribution, caching/storage, photo attribution, privacy, and terms
  compliance review before public exposure.
- Per-route rate limits, abuse controls, CSP, key rotation, least-privilege cloud
  IAM, encrypted backups, data retention, privacy export/deletion, and incident
  runbooks.
- Blue/green or canary deploys, automatic rollback, multi-AZ database, CDN/WAF,
  regional data review, and measured capacity targets.

## Definition of production ready

Production readiness is a verified release gate, not a framework choice. Launch
requires: no mock or fabricated inventory, all secrets in a secret manager, tested
database migrations and restores, monitored provider budgets/quotas, contractual
supplier terms, privacy/consent review, an on-call owner, measured SLOs, and a
rollback drill. The repository can provide the engineering controls; supplier
contracts, cloud accounts, legal review, and operating ownership remain external
dependencies.

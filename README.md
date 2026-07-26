# ExploreX

ExploreX is a production-quality, frontend-only AI travel platform built with React 19, TypeScript, Vite and Tailwind CSS. It combines an editorial travel aesthetic with working local search, filtering, planning, booking, wishlist and authentication flows.

## Run locally

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open the local URL shown by Vite. Create a production build with:

```bash
npm run build
npm run preview
```

## Run with Docker

Build and start the production container with Docker Compose:

```bash
docker compose up -d --build
```

ExploreX will be available at `http://localhost:8088`. The container serves the optimized Vite build through Nginx and supports direct navigation to every React Router route. Port 8088 avoids common local Apache and proxy defaults.

Check or stop the local deployment with:

```bash
docker compose ps
docker compose down
```

## What is included

- Responsive editorial landing page with configurable hero photography
- Sticky navigation with scroll and mobile drawer states
- Functional Flights, Hotels, Experiences and Cars search tabs
- Search result loading skeletons, sorting and error/empty states
- 35 destinations, 56 hotels, 54 experiences and 108 flights
- 20 testimonials, 20 journal articles and 10 mock users
- Destination search, category/country/budget/weather filters and pagination
- Destination galleries, stays, experiences, reviews, map treatments and booking prompts
- Mock experience reservation and bookings management flows
- Conversational AI planner with generated itinerary, estimated budget and saved trips
- Full itinerary timeline with daily details, weather, transport and editable notes
- Persistent wishlist, profile preferences, theme, searches, bookings and trips
- Login, signup, password recovery, OTP and reset-password interfaces
- Route-level code splitting, transitions, toasts, dialogs and accessible focus states
- Journal, About and branded 404 pages

All business data is local and all mutations are stored in `localStorage` through Zustand. No real payment, email or account is created.

## Demo authentication

Any valid email and password of at least eight characters will work. The OTP demo code is `246810`.

## Folder structure

```text
src/
├── app/                 App composition
├── assets/images/       Project-owned imagery
├── components/
│   ├── cards/           Destination, experience, hotel and flight cards
│   ├── common/          Logo, ratings, headings and shared sections
│   ├── forms/           Validated newsletter form
│   ├── hero/            Landing hero
│   ├── navigation/      Navbar, mobile drawer and footer
│   ├── search/          Reusable interactive search widget
│   └── ui/              shadcn-style buttons, dialog, toast and states
├── config/              Central image configuration
├── features/            Domain pages and business-facing UI
├── layouts/             Shared route layout
├── mocks/               Realistic local datasets
├── pages/               Editorial and system pages
├── routes/              Lazy-loaded React Router map
├── services/            Promise-based mock API boundary
├── store/               Persisted Zustand application state
├── styles/              Theme tokens and global responsive styles
├── types/               Shared TypeScript contracts
└── utils/               Formatting and class helpers
```

## Theme

ExploreX uses the supplied brand palette as CSS variables in `src/styles/globals.css`:

| Token | Value | Usage |
| --- | --- | --- |
| Travel orange | `#F97316` | CTAs, selected states, ratings and icons |
| Warm white | `#FFFFFF` | Primary canvas |
| Surface | `#FAFAFA` | Cards, filters and panels |
| Ink | `#111111` | Primary copy and high-contrast surfaces |
| Secondary text | `#666666` | Supporting copy |
| Muted text | `#9CA3AF` | Metadata and quiet labels |
| Border | `#ECECEC` | Dividers and card outlines |
| Success | `#22C55E` | Confirmations and verified states |
| Error | `#EF4444` | Form and service errors |

Typography combines Manrope for editorial display type with DM Sans for UI and reading copy. The optional “Warm display” preference changes surface neutrals without replacing the bright, premium brand canvas.

## Replace the hero image

1. Replace `src/assets/images/hero.jpg` with a high-resolution landscape JPG using the same filename.
2. Keep the focal subject toward the right or centre so the left-aligned hero copy remains legible.
3. If a different filename is required, update only the `hero` import in `src/config/images.ts`.
4. Rebuild the app. Vite will fingerprint and optimize the reference automatically.

The landing page never imports the file directly; it reads it through the central image configuration.

## Mock API design

The UI talks to `src/services/mockApi.ts`, not directly to the mock arrays for search and authentication. Every method is asynchronous and includes a realistic delay so loading states can be exercised. Mock entities live under `src/mocks/` and conform to contracts in `src/types/`.

## Connect a FastAPI backend later

1. Add `VITE_API_BASE_URL=http://localhost:8000` to a local `.env` file.
2. Create a small HTTP client in `src/services/http.ts` that reads `import.meta.env.VITE_API_BASE_URL`.
3. Keep the existing method signatures in `mockApi.ts`, then replace each implementation with `fetch` calls such as `GET /destinations`, `GET /search`, `POST /auth/login`, `POST /trips` and `GET /bookings`.
4. Return payloads matching the TypeScript contracts in `src/types/`. This lets the UI remain unchanged while the data source changes.
5. Configure FastAPI CORS for the Vite origin during development and use secure HTTP-only cookies or short-lived access tokens for authentication.
6. Replace the Zustand `persist` slices for server-owned entities with a query cache such as TanStack Query. Keep local persistence only for device preferences.
7. Validate API responses at the service boundary with the existing Zod dependency before passing them into the UI.

Recommended backend resource shape:

```text
GET    /api/destinations
GET    /api/destinations/{slug}
GET    /api/experiences
GET    /api/hotels
GET    /api/flights/search
POST   /api/auth/login
POST   /api/auth/signup
POST   /api/planner/generate
GET    /api/trips
POST   /api/trips
GET    /api/bookings
POST   /api/bookings
```

## Accessibility

The application uses semantic landmarks, labelled controls, keyboard-friendly dialogs and navigation, visible focus rings, reduced-motion support and AA-conscious text contrast. Photography includes useful alt text; decorative UI images use empty alt attributes.

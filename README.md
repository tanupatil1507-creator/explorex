# ExploreX

> A premium, frontend-only AI travel platform built to be explored, learned from, and extended.

ExploreX is a complete React application with destination discovery, multi-category search, an AI-style trip planner, itineraries, bookings, wishlists, profiles, and mock authentication. It uses realistic local data and browser storage, so every important flow works without a backend.

This README is both a setup guide and a beginner-friendly tour of how the code fits together. If React is new to you, start with [The big picture](#the-big-picture), follow [What happens when the app starts](#what-happens-when-the-app-starts), and then trace one of the [important user flows](#important-user-flows).

## Table of contents

- [Try ExploreX](#try-explorex)
- [Demo credentials](#demo-credentials)
- [What is included](#what-is-included)
- [Technology stack](#technology-stack)
- [The big picture](#the-big-picture)
- [What happens when the app starts](#what-happens-when-the-app-starts)
- [Project structure](#project-structure)
- [Routes and pages](#routes-and-pages)
- [Component guide](#component-guide)
- [Important user flows](#important-user-flows)
- [State and browser persistence](#state-and-browser-persistence)
- [Mock data and API layer](#mock-data-and-api-layer)
- [Styling, theme, and animation](#styling-theme-and-animation)
- [Accessibility and error handling](#accessibility-and-error-handling)
- [How to make a change safely](#how-to-make-a-change-safely)
- [Connect a FastAPI backend later](#connect-a-fastapi-backend-later)
- [Troubleshooting](#troubleshooting)

## Try ExploreX

### Option A: run with Docker

This is the closest experience to a production deployment. Install Docker Desktop, then run:

```bash
docker compose up -d --build
```

Open [http://localhost:8088](http://localhost:8088).

Useful Docker commands:

```bash
# See whether the container is healthy
docker compose ps

# Read server logs
docker compose logs -f

# Stop and remove the local container
docker compose down
```

Docker builds the Vite application and serves the optimized files through Nginx. The Nginx fallback in `nginx.conf` sends unknown paths to `index.html`; this is why refreshing a React route such as `/destinations/kyoto-1` still works.

### Option B: run with Node.js

Requirements:

- Node.js 20 or newer
- npm

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

Other scripts:

```bash
npm run lint       # Check code quality
npm run build      # Type-check and create production bundles
npm run preview    # Preview the production build locally
```

## Demo credentials

There is no real account server. The authentication screens intentionally accept local demo input:

- Login or signup: use any valid email and a password with at least 8 characters.
- Password recovery OTP: use `246810`.
- Google and Apple buttons: create a mock local session.

No real payment, email, reservation, or user account is created.

## What is included

- Editorial landing page with configurable hero photography
- Sticky, responsive navigation and mobile drawer
- Flights, hotels, experiences, and cars search
- Search loading skeletons, sorting, empty states, and error states
- 35 destinations, 56 hotels, 54 experiences, 108 flights, and 32 cars
- Destination filters, pagination, galleries, reviews, stays, and itineraries
- Experience reservation dialog and locally saved bookings
- Conversational AI-style planner with a generated itinerary and estimated budget
- Day-by-day itinerary with weather, transport, map treatment, and notes
- Upcoming, completed, and cancelled booking views
- Persistent destination, experience, and hotel wishlists
- Profile preferences, saved trips, recent searches, and theme control
- Login, signup/register, forgot-password, OTP, and password-reset screens
- Journal, article details, About page, and branded 404 page
- Framer Motion transitions, accessible dialogs, toasts, and focus states

## Technology stack

| Tool | What it does here | Beginner translation |
| --- | --- | --- |
| React 19 | Builds the interface from components | The app's set of reusable UI building blocks |
| TypeScript | Describes and checks data shapes | Catches many mistakes before the app runs |
| Vite | Runs the development server and production build | The tool that starts and packages the app |
| React Router | Matches URLs to pages | Decides which page appears for each address |
| Tailwind CSS | Provides utility classes | Styles spacing, colors, grids, and responsive layouts |
| Zustand | Stores shared app state | A small shared memory used by distant components |
| React Hook Form + Zod | Manages and validates forms | Reads form input and shows useful validation errors |
| Framer Motion | Animates pages, cards, drawers, and dialogs | Adds deliberate movement and transitions |
| Lucide React | Supplies consistent icons | The visual icon library |
| Nginx + Docker | Serves the production build locally | Packages the app into a repeatable local deployment |

## The big picture

The most useful mental model is: **a page composes components, components read typed data, and user actions update local state or navigate to another page**.

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#FFF7ED","primaryTextColor":"#111111","primaryBorderColor":"#F97316","lineColor":"#F97316","secondaryColor":"#FAFAFA","tertiaryColor":"#FFFFFF","fontFamily":"Arial"}}}%%
flowchart LR
    U(["Traveler"]) -->|clicks, types, filters| UI

    subgraph BROWSER["Browser"]
      direction LR
      UI["Pages + Components"]
      ROUTER["React Router"]
      STORE["Zustand Store"]
      STORAGE[("localStorage")]
      UI <-->|navigate| ROUTER
      UI <-->|read / update| STORE
      STORE <-->|persist / restore| STORAGE
    end

    UI -->|async request| API["Mock API service"]
    API -->|filter typed records| DATA[("Mock datasets")]
    DATA --> API -->|Promise result| UI

    classDef orange fill:#F97316,color:#FFFFFF,stroke:#C2410C,stroke-width:2px;
    classDef warm fill:#FFF7ED,color:#111111,stroke:#FDBA74,stroke-width:2px;
    classDef neutral fill:#FFFFFF,color:#111111,stroke:#D1D5DB,stroke-width:1.5px;
    class UI orange;
    class ROUTER,STORE,API warm;
    class U,STORAGE,DATA neutral;
```

### The four layers

1. **Presentation** — files in `components/`, `features/`, `pages/`, and `layouts/` render what the traveler sees.
2. **Navigation** — `routes/AppRoutes.tsx` maps each URL to a lazily loaded page.
3. **State and services** — `store/useAppStore.ts` owns shared persistent state; `services/mockApi.ts` imitates asynchronous backend requests.
4. **Data contracts and records** — `types/index.ts` defines entity shapes, while `mocks/` supplies realistic records matching those shapes.

## What happens when the app starts

Read this diagram from top to bottom. The filename on each card is the next useful file to open in your editor.

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#FFFFFF","primaryTextColor":"#111111","primaryBorderColor":"#F97316","lineColor":"#9CA3AF","secondaryColor":"#FFF7ED","tertiaryColor":"#FAFAFA","fontFamily":"Arial"}}}%%
sequenceDiagram
    autonumber
    participant H as index.html
    participant M as main.tsx
    participant A as App.tsx
    participant S as Zustand store
    participant R as AppRoutes.tsx
    participant L as MainLayout.tsx
    participant P as Selected page

    H->>M: Load the JavaScript entry
    M->>A: Render App inside React StrictMode
    A->>S: Read the persisted theme
    S-->>A: Return light or warm
    A->>A: Apply theme to the html element
    A->>R: Start BrowserRouter and route tree
    R->>R: Match the current URL
    R->>L: Render shared site layout
    L->>P: Outlet renders the matched page
    Note over L,P: Navbar + animated page + Footer
    A-->>H: Toast and error boundary remain available globally
```

In plain language:

1. `index.html` contains the empty `<div id="root">` mount point.
2. `src/main.tsx` asks React to render the application into that element and imports the global CSS.
3. `src/app/App.tsx` attaches global concerns: router, persisted theme, error boundary, and toast area.
4. `src/routes/AppRoutes.tsx` looks at the URL and loads the correct page only when needed.
5. Most routes render inside `src/layouts/MainLayout.tsx`, which surrounds the page with the navbar and footer.
6. The selected feature page combines reusable components and data into the final screen.

## Project structure

```text
explorex/
|-- src/
|   |-- app/                 Global application composition
|   |-- assets/images/       Project-owned local imagery
|   |-- components/
|   |   |-- cards/           Reusable travel result cards
|   |   |-- common/          Logo, rating, favourites, headings, errors
|   |   |-- forms/           Shared validated forms
|   |   |-- hero/            Home-page hero composition
|   |   |-- navigation/      Navbar, mobile drawer, and footer
|   |   |-- search/          Multi-category search widget
|   |   `-- ui/              Small design-system primitives and states
|   |-- config/              Central replaceable image references
|   |-- features/            Product domains and their main pages
|   |-- layouts/             UI shared by a group of routes
|   |-- mocks/               Realistic in-memory datasets
|   |-- pages/               General editorial/system pages
|   |-- routes/              URL-to-page map and lazy loading
|   |-- services/            Async mock backend boundary
|   |-- store/               Shared persistent Zustand state
|   |-- styles/              Brand tokens and global classes
|   |-- types/               Shared TypeScript entity contracts
|   `-- utils/               Formatting and class-name helpers
|-- Dockerfile               Builds the app and creates its web-server image
|-- docker-compose.yml       Runs ExploreX at localhost:8088
|-- nginx.conf               SPA routing and static-file server rules
|-- package.json             Dependencies and development commands
`-- vite.config.ts           Vite, React, Tailwind, and path aliases
```

### Why features and components are separate

- A **feature** understands a product job, such as searching, planning, or managing bookings. Feature pages may own filters, dialogs, or feature-specific state.
- A **component** is reusable presentation, such as a destination card, rating, button, or dialog.
- A **service** performs data work for the UI.
- A **store** holds data that multiple unrelated screens need to share.

For example, `DestinationsPage` owns destination filtering, but each result is rendered by the reusable `DestinationCard`. That card can also appear on Home and Wishlist without copying its markup or favourite behavior.

## Routes and pages

Routes are declared in `src/routes/AppRoutes.tsx`. Most are lazy loaded with `React.lazy`, which keeps the first download smaller. `Suspense` shows `RouteFallback` skeletons while a page bundle is loading.

| URL | Page component | Purpose and main dependencies |
| --- | --- | --- |
| `/` | `HomePage` | Composes Hero, destination and experience cards, planner promotion, itineraries, testimonials, app promotion, and newsletter |
| `/destinations` | `DestinationsPage` | Filters and paginates the `destinations` mock array; renders `DestinationCard` and `EmptyState` |
| `/destinations/:slug` | `DestinationDetailsPage` | Finds one destination by URL slug, builds its gallery and recommendations, and opens planning dialogs |
| `/experiences` | `ExperiencesPage` | Searches, filters, and paginates experiences; its dialog creates a local booking |
| `/planner` | `PlannerPage` | Accepts a prompt, simulates generation, shows budget/travel suggestions, and can save the trip |
| `/itinerary` | `ItineraryPage` | Presents the generated-style daily timeline, map treatment, transport, weather, and notes |
| `/bookings` | `BookingsPage` | Reads persistent bookings and filters them by Upcoming, Completed, or Cancelled |
| `/wishlist` | `WishlistPage` | Joins favourite ID arrays from the store with full mock records and displays three tabs |
| `/profile` | `ProfilePage` | Reads user, searches, trips, and theme from the store; links back into itinerary and search flows |
| `/search` | `SearchResultsPage` | Parses URL parameters, calls `mockApi.search`, records the search, sorts results, and chooses the correct card type |
| `/blog` | `JournalPage` | Displays journal cards from `blogs` |
| `/blog/:slug` | `JournalPage` | Uses the same component in article-detail mode when a slug exists |
| `/about` | `AboutPage` | Presents brand values and company information |
| `/login` | `AuthPage` in `login` mode | Validates credentials, calls mock login, stores the user, and navigates to Profile |
| `/signup`, `/register` | `AuthPage` in `signup` mode | Validates name/email/password and creates a mock local session |
| `/forgot-password` | `AuthPage` in `forgot` mode | Starts the mock recovery flow |
| `/verify-otp` | `AuthPage` in `otp` mode | Validates the demo code `246810` |
| `/reset-password` | `AuthPage` in `reset` mode | Validates a new password and returns the user to Login |
| Any unknown URL | `NotFoundPage` | Branded recovery page with links back into the application |

Authentication pages intentionally sit outside `MainLayout`; this gives them a focused full-screen composition without the regular navbar and footer.

## Component guide

### App, layout, and navigation

| Component | Responsibility | Important inputs or connections |
| --- | --- | --- |
| `App` | Connects global behavior around the entire app | Reads `theme`; renders `AppErrorBoundary`, `BrowserRouter`, `AppRoutes`, and `Toast` |
| `AppRoutes` | Defines route matching and lazy page loading | Uses `MainLayout`, `Suspense`, `RouteFallback`, and `ScrollToTop` |
| `MainLayout` | Provides shared chrome and page fade transition | Renders `Navbar`, animated `Outlet`, and `Footer` |
| `Navbar` | Desktop/mobile navigation, scroll styling, language selector, and auth-aware controls | Reads `user`; calls `showToast`; reacts to route and scroll position |
| `Footer` | Brand summary, site links, social previews, and contact link | Calls `showToast` for intentionally mocked social buttons |
| `Logo` | Reusable ExploreX mark linking to Home | `light` changes contrast on dark/photo surfaces |
| `AppErrorBoundary` | Catches unexpected render errors and presents a recovery screen | Wraps the whole app in `App.tsx` |

### Search, cards, and content building blocks

| Component | Responsibility | Important inputs or connections |
| --- | --- | --- |
| `HeroBanner` | Builds the home hero collage, value highlights, and embedded search | Reads central `images` config and renders `SearchWidget` |
| `SearchWidget` | Holds search-tab and field state, then builds a shareable query-string URL | `compact` switches between hero and results-page styling |
| `DestinationCard` | Shows destination photo, rating, price, details link, and favourite action | Receives a `Destination`; reads/toggles destination favourites |
| `ExperienceCard` | Shows an activity and optionally starts a booking | Receives an `Experience` and optional `onBook`; reads/toggles favourites |
| `HotelCard` | Shows a stay, amenities, rating, price, and optional booking action | Receives a `Hotel` and optional `onBook` callback |
| `FlightCard` | Shows route, schedule, stops, duration, price, and selection action | Receives a `Flight` and optional `onSelect` callback |
| `CarCard` | Shows rental company, seats, transmission, fuel, rating, and price | Receives a `Car` and optional `onSelect` callback |
| `FavouriteButton` | Accessible heart toggle shared by favourite-enabled cards | Receives `active`, `onClick`, and an accessible `label` |
| `Rating` | Formats a star rating and optional review count consistently | Receives `value`, optional `reviews`, and optional `light` style |
| `SectionHeading` | Keeps editorial section headings and “View all” links consistent | Receives eyebrow, title, copy, link, and link label |
| `Testimonials` | Displays mock testimonials with animated selection | Reads `testimonials` and owns the active testimonial index |
| `Newsletter` | Validates an email subscription form | Uses React Hook Form, Zod, and the global toast action |

### UI primitives and feedback

| Component | Responsibility | Important inputs or connections |
| --- | --- | --- |
| `Button` | Standardizes primary, secondary, and dark button variants | Extends native button props; defaults to `type="button"` to prevent accidental form submission |
| `Dialog` | Renders an animated modal above the app using a React portal | Receives `open`, `onClose`, `title`, and child content |
| `Toast` | Shows short global success/feedback messages and dismisses after 3.2 seconds | Reads `toast` and calls `clearToast` in the store |
| `Pagination` | Renders previous, next, and page controls | Controlled by `page`, `total`, and `onChange` |
| `CardSkeleton` | Represents card-shaped loading placeholders | `count` controls how many placeholders appear |
| `EmptyState` | Gives users a useful recovery when a result collection is empty | Accepts custom title/message and optional reset callback |

### Feature pages as coordinators

A page component usually does four things: owns temporary screen state, derives visible data, connects callbacks, and composes reusable UI.

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#FFF7ED","primaryTextColor":"#111111","primaryBorderColor":"#F97316","lineColor":"#F97316","secondaryColor":"#FFFFFF","tertiaryColor":"#FAFAFA","fontFamily":"Arial"}}}%%
flowchart TB
    PAGE["Feature page"] --> TEMP["Local UI state\nfilters, tab, dialog, loading"]
    PAGE --> DERIVED["Derived values\nfiltered, sorted, paginated"]
    PAGE --> SHARED["Shared Zustand state\nuser, favourites, bookings, trips"]
    PAGE --> SERVICE["Service request\nmockApi.search or login"]
    PAGE --> COMPOSE["Reusable components"]
    COMPOSE --> CARDS["Cards"]
    COMPOSE --> UI["Button / Dialog / Toast / EmptyState"]
    COMPOSE --> NAV["Links and navigation"]

    classDef lead fill:#F97316,color:#FFFFFF,stroke:#C2410C,stroke-width:2px;
    classDef logic fill:#FFF7ED,color:#111111,stroke:#FDBA74,stroke-width:1.5px;
    classDef view fill:#FFFFFF,color:#111111,stroke:#D1D5DB,stroke-width:1.5px;
    class PAGE lead;
    class TEMP,DERIVED,SHARED,SERVICE logic;
    class COMPOSE,CARDS,UI,NAV view;
```

## Important user flows

### 1. Search flow

This is the best end-to-end flow to study because it touches local component state, URL state, routing, an async service, mock data, shared state, loading UI, and result cards.

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#FFFFFF","primaryTextColor":"#111111","primaryBorderColor":"#F97316","lineColor":"#F97316","secondaryColor":"#FFF7ED","tertiaryColor":"#FAFAFA","fontFamily":"Arial"}}}%%
flowchart TD
    A(["Traveler opens SearchWidget"]) --> B["Choose Flights / Hotels / Experiences / Cars"]
    B --> C["Enter origin, destination, date, travelers"]
    C --> D["SearchWidget creates URLSearchParams"]
    D --> E["Navigate to /search?... query"]
    E --> F["SearchResultsPage parses query"]
    F --> G["Save recent search in Zustand"]
    F --> H["Show CardSkeleton"]
    H --> I["mockApi.search params"]
    I --> J[("Matching mock dataset")]
    J --> K{"Request outcome"}
    K -->|success + records| L["Sort results"]
    K -->|success + no records| M["EmptyState"]
    K -->|failure| N["Error panel"]
    L --> O{"Search type"}
    O -->|Flights| P["FlightCard list"]
    O -->|Hotels| Q["HotelCard grid"]
    O -->|Experiences| R["ExperienceCard grid"]
    O -->|Cars| S["CarCard grid"]

    classDef action fill:#F97316,color:#FFFFFF,stroke:#C2410C,stroke-width:2px;
    classDef process fill:#FFF7ED,color:#111111,stroke:#FDBA74,stroke-width:1.5px;
    classDef state fill:#FFFFFF,color:#111111,stroke:#9CA3AF,stroke-width:1.5px;
    class A,E,O action;
    class B,C,D,F,G,H,I,K,L process;
    class J,M,N,P,Q,R,S state;
```

Files to open in order:

1. `src/components/search/SearchWidget.tsx`
2. `src/routes/AppRoutes.tsx`
3. `src/features/search/SearchResultsPage.tsx`
4. `src/services/mockApi.ts`
5. The matching file in `src/mocks/`
6. The matching component in `src/components/cards/`
7. `src/store/useAppStore.ts` for recent-search persistence

### 2. Authentication and password recovery flow

One `AuthPage` supports five modes. The route supplies the mode, and the component changes its content, fields, validation rules, and next destination.

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#FFF7ED","primaryTextColor":"#111111","primaryBorderColor":"#F97316","lineColor":"#F97316","secondaryColor":"#FFFFFF","tertiaryColor":"#FAFAFA","fontFamily":"Arial"}}}%%
stateDiagram-v2
    [*] --> Login
    Login --> Profile: valid email + 8 character password
    Login --> ForgotPassword: Forgot password
    Login --> Signup: Create an account
    Signup --> Profile: valid name, email, password
    Signup --> Login: Already a member
    ForgotPassword --> VerifyOTP: submit valid email
    VerifyOTP --> ResetPassword: code is 246810
    VerifyOTP --> VerifyOTP: incorrect code shows field error
    ResetPassword --> ResetComplete: password has 8+ characters
    ResetComplete --> Login: Continue to login
    Profile --> [*]: Log out clears user
```

Validation runs before any simulated request. `mockApi.login` creates a display name and avatar from the email. The `login` store action saves that profile, `navigate("/profile")` changes the page, and Zustand persistence keeps the session after a refresh.

### 3. Favourite to Wishlist flow

Cards store only entity IDs, not duplicate copies of the full objects. Wishlist uses those IDs to select the current full records from the mock datasets.

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#FFFFFF","primaryTextColor":"#111111","primaryBorderColor":"#F97316","lineColor":"#F97316","secondaryColor":"#FFF7ED","tertiaryColor":"#FAFAFA","fontFamily":"Arial"}}}%%
sequenceDiagram
    autonumber
    actor T as Traveler
    participant C as DestinationCard
    participant F as FavouriteButton
    participant Z as Zustand store
    participant LS as localStorage
    participant W as WishlistPage
    participant D as Mock destinations

    T->>F: Click heart
    F->>C: Run onClick
    C->>Z: toggleDestination(destination.id)
    Z->>Z: Add ID or remove existing ID
    Z->>LS: Persist updated favourite IDs
    T->>W: Open Wishlist
    W->>Z: Read destinationFavourites
    W->>D: Filter records whose IDs are saved
    D-->>W: Return full destination objects
    W-->>T: Render DestinationCard grid
```

### 4. Experience booking flow

`ExperiencesPage` stores the selected experience in local component state and opens `Dialog`. After the mock form is confirmed, it builds a typed `Booking`, calls `addBooking`, closes the dialog, and shows a toast. `BookingsPage` immediately sees the new record because both pages use the same Zustand store.

### 5. AI planner to saved itinerary flow

`PlannerPage` owns the conversation and generating state. A submitted prompt triggers a short simulated delay, then reveals a curated local plan using mock hotels and flights. “Save Trip” calls the store's `saveTrip`; “View itinerary” navigates to `/itinerary`. The PDF button is a mocked export confirmation rather than a binary file generator.

## State and browser persistence

Not every value belongs in the shared store.

| State kind | Examples | Where it lives | Why |
| --- | --- | --- | --- |
| Temporary screen state | Open dialog, selected tab, text filter, current page | `useState` inside a component | Only that mounted screen needs it |
| Derived state | Filtered destinations, sorted results, visible page slice | `useMemo` or direct calculation | It can be calculated from existing state and should not be duplicated |
| Shared persistent state | User, favourites, bookings, trips, searches, theme | Zustand in `useAppStore.ts` | Multiple routes need it and refreshes should preserve it |
| URL state | Search type, origin, destination, date, travelers, blog/destination slug | React Router path and query string | It makes navigation bookmarkable and shareable |
| Server-like records | Destinations, hotels, flights, experiences, cars | `src/mocks/` through `mockApi` where appropriate | Mimics data that will eventually come from a backend |

The persisted store uses the browser key `explorex-store`. The `partialize` function deliberately removes toasts before saving because a temporary notification should not reappear after a refresh.

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#FFF7ED","primaryTextColor":"#111111","primaryBorderColor":"#F97316","lineColor":"#9CA3AF","secondaryColor":"#FFFFFF","tertiaryColor":"#FAFAFA","fontFamily":"Arial"}}}%%
flowchart LR
    ACTION["Store action"] --> SET["Zustand set"]
    SET --> MEMORY["Current in-memory state"]
    MEMORY --> SUBSCRIBERS["Subscribed components re-render"]
    MEMORY --> PARTIAL["Remove transient toast"]
    PARTIAL --> LOCAL[("localStorage: explorex-store")]
    LOCAL -->|next app start| HYDRATE["Zustand hydration"]
    HYDRATE --> MEMORY

    classDef orange fill:#F97316,color:#FFFFFF,stroke:#C2410C,stroke-width:2px;
    classDef warm fill:#FFF7ED,color:#111111,stroke:#FDBA74,stroke-width:1.5px;
    classDef neutral fill:#FFFFFF,color:#111111,stroke:#D1D5DB,stroke-width:1.5px;
    class ACTION orange;
    class SET,MEMORY,PARTIAL,HYDRATE warm;
    class SUBSCRIBERS,LOCAL neutral;
```

To reset the demo to its initial state, open the browser developer console and run:

```js
localStorage.removeItem("explorex-store");
location.reload();
```

## Mock data and API layer

### Data contracts

`src/types/index.ts` defines the shared shapes for:

- `Destination`
- `Experience`
- `Hotel`
- `Flight`
- `Car`
- `Testimonial`
- `BlogPost`
- `Booking`
- `SearchParams`
- `UserProfile`

These interfaces are the agreement between data, services, pages, and cards. If `HotelCard` expects a `Hotel`, TypeScript verifies that its caller passes all required hotel fields with the correct value types.

### Dataset map

| File | Exports | How it is used |
| --- | --- | --- |
| `mocks/destinations.ts` | 35 destinations | Home, directory, detail pages, flights, hotels, experiences, and cars |
| `mocks/hotels.ts` | 56 hotels | Search, destination details, planner, wishlist |
| `mocks/experiences.ts` | 54 experiences | Home, search, directory, destination details, wishlist |
| `mocks/flights.ts` | 108 flights | Search and planner |
| `mocks/cars.ts` | 32 rental cars | Search results |
| `mocks/bookings.ts` | Initial booking records | Seeds the persisted store |
| `mocks/content.ts` | Testimonials, blogs, and users | Home testimonials, journal, and realistic sample content |
| `mocks/index.ts` | Re-exports datasets | Lets consumers import several datasets from `@/mocks` |

Some datasets are generated from smaller seed lists with `Array.from`. This keeps the source maintainable while still creating enough records for filtering, sorting, and pagination.

### Small supporting modules

These files are short, but they remove repeated details from the rest of the application:

| Export | File | Job |
| --- | --- | --- |
| `images`, `travelImages` | `config/images.ts` | Keeps the owned hero image and remote editorial image references in one replaceable catalog |
| `formatCurrency` | `utils/format.ts` | Formats numeric prices as US-dollar labels in every card and booking view |
| `sleep` | `utils/format.ts` | Creates the realistic delay used by mock service calls |
| `cn` | `utils/cn.ts` | Combines conditional class names with `clsx` and resolves Tailwind conflicts with `tailwind-merge` |
| `initialBookings` | `mocks/bookings.ts` | Supplies the first booking records used when the Zustand store has no saved browser state |

`cn` is a common React design-system pattern. For example, `Button` combines its base classes, selected variant, and caller-provided `className` through `cn` so later Tailwind utilities override earlier conflicting ones predictably.

### Why use `mockApi` instead of importing everything directly?

`src/services/mockApi.ts` is a replaceable boundary. It currently waits briefly with `sleep`, filters local arrays, and returns a Promise. Pages therefore practice real asynchronous states without knowing whether data came from memory or the network.

```text
Today:  Page -> mockApi.search() -> local arrays -> Promise result
Later:  Page -> api.search()     -> FastAPI HTTP -> JSON result
```

The page can remain mostly unchanged when the real backend arrives.

## Styling, theme, and animation

The visual language is defined centrally in `src/styles/globals.css`, then composed with Tailwind utility classes inside components.

| Brand token | Value | Typical use |
| --- | --- | --- |
| Travel orange | `#F97316` | CTAs, selected states, ratings, and icons |
| Warm white | `#FFFFFF` | Primary canvas |
| Surface | `#FAFAFA` | Cards, filters, and panels |
| Ink | `#111111` | Primary text and dark surfaces |
| Secondary text | `#666666` | Supporting copy |
| Muted text | `#9CA3AF` | Metadata and quiet labels |
| Border | `#ECECEC` | Dividers and outlines |
| Success | `#22C55E` | Confirmation states |
| Error | `#EF4444` | Validation and service errors |

Manrope is used for editorial display type and DM Sans for interface/readable copy. Shared CSS classes such as `site-container`, `section-space`, `section-title`, `field`, `card`, and `btn` keep proportions consistent across the product.

The profile's “Warm display” switch calls `setTheme`. `App.tsx` writes the selected value to `document.documentElement.dataset.theme`, allowing CSS variables to change the page surfaces. Zustand persists the choice.

Framer Motion is applied selectively:

- `MainLayout` fades between routes.
- `Navbar` enters from above and the mobile drawer slides from the right.
- `Dialog` and `Toast` animate in and out with `AnimatePresence`.
- Cards and home sections use small hover or in-view movements.
- Global CSS respects reduced-motion preferences.

### Replace the hero image

1. Replace `src/assets/images/hero.jpg` with a high-resolution landscape JPG using the same filename.
2. Keep the main subject near the right or center so left-aligned copy remains readable.
3. If you need a different filename, update the `hero` import in `src/config/images.ts`.
4. Rebuild the app.

The hero imports the central `images.hero` reference, not the file directly. This makes future image changes predictable.

## Accessibility and error handling

The application includes:

- Semantic `main`, `section`, `nav`, `header`, `footer`, and article landmarks
- Visible keyboard focus styles
- Accessible labels on icon-only and search controls
- Dialog semantics with `role="dialog"`, `aria-modal`, and a labelled heading
- Status semantics for toasts
- Useful image alternative text and empty alt text for decoration
- Responsive controls that work with mouse, touch, and keyboard
- Reduced-motion support
- Contrast-conscious text and control colors
- Empty, loading, error, not-found, and unexpected-render recovery UI

`AppErrorBoundary` is the final safety net for unexpected component render failures. Expected request failures belong inside the feature page, as demonstrated by `SearchResultsPage`, because the page can give a more specific recovery message.

## How to make a change safely

### Example: add a new destination

1. Open `src/types/index.ts` and read the `Destination` interface.
2. Add a correctly shaped seed entry in `src/mocks/destinations.ts`.
3. Confirm its `slug` is unique because `/destinations/:slug` uses it as the lookup key.
4. Use images that include meaningful alt-text context in the rendering component.
5. Run `npm run lint` and `npm run build`.
6. Check the directory filters, destination detail route, and wishlist heart.

### Example: add a new page

1. Create the page under the closest feature folder, for example `src/features/support/SupportPage.tsx`.
2. Export a named component.
3. Lazily import it in `src/routes/AppRoutes.tsx`.
4. Add a `<Route>` with its URL.
5. Add a `Link` or `NavLink` where travelers should discover it.
6. Prefer existing components and global classes before creating new ones.
7. Verify direct refresh of the new route in the Docker version.

### Example: add shared state

Ask three questions first:

1. Does more than one distant component need this value?
2. Should it survive navigation?
3. Should it survive a browser refresh?

If all answers are no, use local `useState`. If multiple routes need it, add a typed field and action to `AppState`. If it is temporary, exclude it in `partialize` so it is not written to localStorage.

### Code conventions worth preserving

- Use the `@/` alias for imports from `src/`.
- Keep entity interfaces in `src/types/` rather than redefining them in cards.
- Pass callbacks into presentation components instead of embedding page-specific navigation inside every card.
- Select only the Zustand values/actions a component needs: `useAppStore((state) => state.theme)`.
- Calculate filtered/sorted collections from source state instead of storing duplicates.
- Keep mocked network behavior behind `services/` when a real backend will later replace it.
- Use semantic HTML and always label icon-only buttons.

## Connect a FastAPI backend later

The recommended migration is incremental: keep component props and TypeScript contracts stable while swapping the service implementation.

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#FFFFFF","primaryTextColor":"#111111","primaryBorderColor":"#F97316","lineColor":"#F97316","secondaryColor":"#FFF7ED","tertiaryColor":"#FAFAFA","fontFamily":"Arial"}}}%%
flowchart LR
    PAGE["React feature page"] --> SERVICE["Typed service function"]
    SERVICE --> HTTP["fetch + VITE_API_BASE_URL"]
    HTTP --> API["FastAPI route"]
    API --> DB[("Database")]
    DB --> API
    API --> JSON["JSON response"]
    JSON --> VALIDATE["Zod validation"]
    VALIDATE --> SERVICE --> PAGE

    classDef orange fill:#F97316,color:#FFFFFF,stroke:#C2410C,stroke-width:2px;
    classDef warm fill:#FFF7ED,color:#111111,stroke:#FDBA74,stroke-width:1.5px;
    classDef neutral fill:#FFFFFF,color:#111111,stroke:#D1D5DB,stroke-width:1.5px;
    class PAGE,API orange;
    class SERVICE,HTTP,VALIDATE warm;
    class DB,JSON neutral;
```

1. Add `VITE_API_BASE_URL=http://localhost:8000` to a local `.env` file.
2. Create `src/services/http.ts` with a small `fetch` wrapper reading `import.meta.env.VITE_API_BASE_URL`.
3. Keep service method inputs and results compatible with `src/types/index.ts`.
4. Replace each mock implementation gradually, starting with read-only search.
5. Validate unknown JSON with Zod at the service boundary before the UI uses it.
6. Configure FastAPI CORS for the Vite development origin.
7. Use secure HTTP-only cookies or short-lived access tokens for real authentication.
8. Move server-owned collections to a query cache such as TanStack Query; keep Zustand for UI/device preferences.
9. Remove or migrate localStorage data when the backend becomes the source of truth.

Suggested API shape:

```text
GET    /api/destinations
GET    /api/destinations/{slug}
GET    /api/experiences
GET    /api/hotels
GET    /api/flights/search
GET    /api/cars/search
POST   /api/auth/login
POST   /api/auth/signup
POST   /api/auth/forgot-password
POST   /api/auth/verify-otp
POST   /api/planner/generate
GET    /api/trips
POST   /api/trips
GET    /api/bookings
POST   /api/bookings
```

## Troubleshooting

### A direct route shows a 404 in Docker

Make sure the container uses the included `nginx.conf`. Its `try_files` rule must fall back to `/index.html` so React Router can interpret the path.

### Port 8088 is already in use

Change the host side of the mapping in `docker-compose.yml`, for example from `8088:80` to `8090:80`, then open `http://localhost:8090`.

### Changes do not appear in Docker

The production image contains a build snapshot. Rebuild it:

```bash
docker compose up -d --build
```

For rapid code editing, prefer `npm run dev`, which supports hot updates.

### Old favourites or login state keep returning

ExploreX intentionally persists demo state. Remove the `explorex-store` localStorage key using the reset snippet in [State and browser persistence](#state-and-browser-persistence).

### Search returns fallback results instead of nothing

This is intentional demo behavior in `mockApi.search`: when a destination query has no match, it returns a curated slice so every search path remains explorable. Change that fallback to an empty array if you want to test `EmptyState` through search.

### Mermaid diagrams do not render in an editor

GitHub renders Mermaid blocks automatically. In a local editor, install or enable Mermaid Markdown preview support. The text and tables around each diagram still explain the same flow.

---

ExploreX is designed as a learning-friendly frontend: begin at `src/main.tsx`, follow the route into one feature page, then trace that page's imports outward to components, services, state, types, and mock data. That path mirrors how the application itself comes together.

# Overview

Stone is a mobile-first web application for kidney stone prevention. It serves as a patient-facing platform where users interact with an AI voice/chat agent called "Stone" to manage their kidney stone prevention journey. The app includes patient onboarding via QR codes, a chat/voice agent interface, lab trends visualization, health records syncing, and profile/settings management.

The design aesthetic is clean and medical-inspired (similar to Apple Health or modern fintech apps), with a dark blue primary color scheme and system font stack.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, built with Vite
- **Routing**: Wouter (lightweight client-side router)
- **State Management / Data Fetching**: TanStack React Query for server state management
- **UI Components**: Shadcn/ui (new-york style) built on Radix UI primitives with Tailwind CSS
- **Charting**: Recharts for lab trends visualization
- **Styling**: Tailwind CSS with CSS custom properties for theming. The design system uses specific medical-themed colors (dark blue `#1E3A5F` primary, bright blue `#2563EB` accent)
- **Icons**: Lucide React
- **Path aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Key Pages
- `/onboard` — Patient sign-up form with QR code integration (query param `?code=xyz`)
- `/` — Home page with chat/voice agent interface (text messaging + voice call mode)
- `/trends` — Lab metrics chart with interactive metric selector pills and AI-generated insights
- `/records` — Health records sync (connect MyChart, Epic, etc.) with multiple states (not synced, picking provider, syncing, synced)
- `/settings` — Profile & settings with editable fields, communication preferences, quiet hours

### Navigation
- Hamburger menu (slides from right) for navigating between main sections
- Bottom tab-style navigation is not used; the app uses route-based navigation with wouter

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript, executed via TSX
- **API Pattern**: RESTful JSON API under `/api/` prefix
- **Session Management**: Session-based identification using `x-session-id` header stored in localStorage (not cookie-based auth)
- **Chat Agent**: Server-side hardcoded response mapping (no real AI integration yet — responses are pattern-matched from a dictionary of keywords). This is a placeholder for future AI agent integration.

### Data Storage
- **Database**: PostgreSQL via Neon Serverless (`@neondatabase/serverless`)
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema location**: `shared/schema.ts` — shared between client and server
- **Schema push**: `npm run db:push` uses drizzle-kit to push schema changes
- **Tables**:
  - `patients` — Patient profiles with contact info, communication preferences, onboarding codes, session IDs, and health records sync status
  - `messages` — Chat messages between patients and the AI agent, with support for card data (medications, food lists) and suggestion chips stored as JSONB
  - `lab_results` — Time-series lab metrics (citrate, oxalate, calcium, sodium, uric acid, pH, volume)
  - `interventions` — Medical interventions tied to specific metrics and dates

### Storage Layer
- `server/storage.ts` defines an `IStorage` interface and `DatabaseStorage` implementation
- All database operations go through this abstraction layer, making it possible to swap implementations

### Build System
- **Development**: Vite dev server with HMR, proxied through Express
- **Production Build**: Two-step process via `script/build.ts`:
  1. Vite builds the client to `dist/public/`
  2. esbuild bundles the server to `dist/index.cjs`
- Server deps are selectively bundled (allowlisted) to reduce cold start syscalls

### API Endpoints Pattern
- `POST /api/onboard` — Patient registration, returns sessionId and virtualPhoneNumber
- `GET /api/messages` — Fetch chat history (requires x-session-id header)
- `POST /api/messages` — Send a message and receive agent response
- `GET /api/labs/:metric` — Fetch lab results for a specific metric
- `GET /api/records/status` — Health records sync status
- `POST /api/oauth/initiate` — Initiate health records connection (also seeds sample lab data)
- `POST /api/oauth/disconnect` — Disconnect health records
- `POST /api/oauth/resync` — Re-sync health records
- `GET /api/profile` — Get patient profile
- `PATCH /api/profile` — Update patient profile
- `POST /api/account/delete` — Account deletion (requires confirmation)

## External Dependencies

### Database
- **Neon Serverless PostgreSQL** — Connected via `DATABASE_URL` environment variable. Uses WebSocket connections (`ws` package) for serverless compatibility.

### Key NPM Packages
- `drizzle-orm` + `drizzle-kit` — ORM and migration tooling
- `@neondatabase/serverless` — Neon PostgreSQL client
- `@tanstack/react-query` — Async state management
- `recharts` — Charting library for lab trends
- `wouter` — Lightweight React router
- `zod` + `drizzle-zod` — Schema validation
- `express` — HTTP server
- `connect-pg-simple` — PostgreSQL session store (available but session management currently uses custom header-based approach)

### Replit-Specific
- `@replit/vite-plugin-runtime-error-modal` — Error overlay in development
- `@replit/vite-plugin-cartographer` — Dev tooling (dev only)
- `@replit/vite-plugin-dev-banner` — Dev banner (dev only)

### Environment Variables Required
- `DATABASE_URL` — PostgreSQL connection string (required, Neon serverless format)
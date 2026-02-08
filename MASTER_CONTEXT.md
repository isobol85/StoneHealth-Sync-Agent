# Stone - Kidney Stone Prevention App: Master Context Document

> **Purpose**: This document captures the full architecture, tech stack, data model, API surface, and page-by-page breakdown of the Stone app. Use it to onboard quickly or as a reference while developing.

---

## 1. What Is This?

**Stone** is a mobile-first web app for kidney stone prevention. Patients interact with an AI voice/chat agent (called "Stone") to manage their prevention journey. Key workflows:

- Patient onboarding via QR code
- Chat and voice agent interface for health Q&A
- Lab trends visualization (supersaturation risk, influenceable factors)
- Health records syncing (MyChart / EHR integration)
- Profile, communication preferences, and settings management

**Design**: Clean, medical-inspired UI (think Apple Health or modern fintech). Dark blue primary (`#1E3A5F`), bright blue accent (`#2563EB`), mobile-first with a `max-width: 420px` app shell.

---

## 2. Tech Stack

| Layer         | Technology                                                    |
|---------------|---------------------------------------------------------------|
| Frontend      | React 18 + TypeScript, Vite 7, Wouter (routing)              |
| State         | TanStack React Query 5 (server state)                        |
| UI Components | Shadcn/ui (new-york style) on Radix UI primitives            |
| Styling       | Tailwind CSS 3 + CSS custom properties                       |
| Charts        | Recharts 2                                                   |
| Animations    | Framer Motion                                                |
| Forms         | React Hook Form + Zod validation                             |
| Icons         | Lucide React                                                 |
| Backend       | Node.js + Express 5, TypeScript (via tsx)                    |
| Database      | PostgreSQL (Neon Serverless) via WebSocket                   |
| ORM           | Drizzle ORM + drizzle-zod                                    |
| Build         | Vite (client) + esbuild (server bundle)                      |
| Runtime       | Originally deployed on Replit                                |

---

## 3. Project Structure

```
StoneHealth-Sync-Agent/
├── client/                       # React frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── onboarding.tsx    # Sign-up with QR code
│   │   │   ├── home.tsx          # Chat + voice agent interface
│   │   │   ├── trends.tsx        # Lab metrics & risk visualization
│   │   │   ├── records.tsx       # Health records sync (MyChart)
│   │   │   ├── settings.tsx      # Profile & preferences
│   │   │   └── not-found.tsx
│   │   ├── components/ui/        # ~50 Shadcn/ui components
│   │   ├── hooks/                # Custom React hooks
│   │   ├── lib/
│   │   │   ├── queryClient.ts    # TanStack Query + apiRequest helper
│   │   │   └── utils.ts          # cn() and other utilities
│   │   ├── App.tsx               # Router, nav shell, hamburger menu
│   │   ├── main.tsx              # React entry point
│   │   └── index.css             # Tailwind + CSS custom properties
│   └── index.html
├── server/
│   ├── index.ts                  # Express app bootstrap + logging
│   ├── routes.ts                 # All 13 API endpoints
│   ├── storage.ts                # IStorage interface + DatabaseStorage
│   ├── db.ts                     # Drizzle ORM + Neon connection
│   ├── static.ts                 # Static file serving (production)
│   └── vite.ts                   # Vite dev server middleware
├── shared/
│   └── schema.ts                 # DB schema (Drizzle) + Zod validation
├── script/
│   └── build.ts                  # Two-step build pipeline
├── package.json
├── tsconfig.json                 # Path aliases: @/ -> client/src, @shared/ -> shared/
├── vite.config.ts
├── tailwind.config.ts
├── drizzle.config.ts
└── components.json               # Shadcn/ui config
```

---

## 4. Database Schema

All tables use UUID primary keys (`gen_random_uuid()`). Defined in `shared/schema.ts`.

### `patients`

| Column                  | Type      | Notes                                    |
|-------------------------|-----------|------------------------------------------|
| `id`                    | varchar   | PK, UUID                                |
| `full_name`             | text      | Required                                 |
| `phone_number`          | text      | Required                                 |
| `email`                 | text      | Required, unique                         |
| `onboarding_code`       | text      | QR code value from onboarding            |
| `virtual_phone_number`  | text      | Auto-generated for agent contact         |
| `session_id`            | text      | Unique, used for auth via header         |
| `sms_enabled`           | boolean   | Default: true                            |
| `whatsapp_enabled`      | boolean   | Default: false                           |
| `voice_enabled`         | boolean   | Default: false                           |
| `email_enabled`         | boolean   | Default: true                            |
| `notification_frequency`| text      | Default: "few_times_week"                |
| `quiet_hours_enabled`   | boolean   | Default: false                           |
| `quiet_hours_start`     | text      | Default: "22:00"                         |
| `quiet_hours_end`       | text      | Default: "08:00"                         |
| `paused_communications` | boolean   | Default: false                           |
| `records_connected`     | boolean   | Default: false                           |
| `records_provider`      | text      | e.g. "Epic MyChart"                      |
| `records_last_synced`   | timestamp |                                          |
| `records_lab_count`     | integer   | Default: 0                               |
| `records_med_count`     | integer   | Default: 0                               |
| `records_condition_count`| integer  | Default: 0                               |

### `messages`

| Column        | Type      | Notes                                       |
|---------------|-----------|---------------------------------------------|
| `id`          | varchar   | PK, UUID                                    |
| `patient_id`  | varchar   | FK to patients                              |
| `sender`      | text      | "user" or "agent"                           |
| `content`     | text      | Message body                                |
| `message_type`| text      | "text" or "card"                            |
| `card_data`   | jsonb     | Structured card payload (meds, food lists)  |
| `chips`       | jsonb     | Quick-reply suggestion strings              |
| `created_at`  | timestamp | Auto-set                                    |

### `lab_results`

| Column       | Type      | Notes                        |
|--------------|-----------|------------------------------|
| `id`         | varchar   | PK, UUID                     |
| `patient_id` | varchar   | FK to patients               |
| `metric`     | text      | e.g. "citrate", "ss_caox"   |
| `value`      | integer   | Stored as value * 100        |
| `unit`       | text      | e.g. "mg/day", "DG"         |
| `date`       | timestamp |                              |

### `interventions`

| Column       | Type      | Notes                               |
|--------------|-----------|---------------------------------------|
| `id`         | varchar   | PK, UUID                             |
| `patient_id` | varchar   | FK to patients                       |
| `metric`     | text      | Which lab metric this relates to     |
| `label`      | text      | e.g. "Started potassium citrate"     |
| `date`       | timestamp |                                       |

### Supported Lab Metrics (13 total)

`ss_caox`, `ss_caphos`, `ss_ua`, `citrate`, `oxalate`, `calcium`, `sodium`, `ph`, `volume`, `uun`, `sulfate`, `ammonium`, `phosphorus`

---

## 5. API Endpoints

**Auth model**: Custom session via `x-session-id` header (UUID stored in `localStorage`). No passwords, no JWT, no cookies.

### Onboarding

| Method | Path             | Description                                        |
|--------|------------------|----------------------------------------------------|
| POST   | `/api/onboard`   | Register patient. Returns `sessionId` + virtual #. Seeds welcome message. |

**Body**: `{ fullName, phoneNumber, email, code? }`

### Messaging

| Method | Path              | Description                                    |
|--------|-------------------|------------------------------------------------|
| GET    | `/api/messages`   | Get all messages for the session's patient     |
| POST   | `/api/messages`   | Send a message, get hardcoded agent response   |

**POST body**: `{ content: string }`

### Lab Data

| Method | Path                | Description                                           |
|--------|---------------------|-------------------------------------------------------|
| GET    | `/api/labs/:metric` | Get lab results + target ranges + interventions + AI annotation |

**Response includes**: `metric`, `unit`, `targetMin`, `targetMax`, `dataPoints[]`, `interventions[]`, `annotation`

### Health Records

| Method | Path                    | Description                                      |
|--------|-------------------------|--------------------------------------------------|
| GET    | `/api/records/status`   | Connection status + summary counts               |
| POST   | `/api/oauth/initiate`   | Connect to provider. Seeds 6 months of sample lab data for all 13 metrics. |
| POST   | `/api/oauth/disconnect` | Disconnect records, reset counts                 |
| POST   | `/api/oauth/resync`     | Update `lastSynced` timestamp                    |

**Initiate body**: `{ providerId: string }` (e.g. "epic", "sentara", "mayo")

### Profile

| Method | Path                  | Description                                    |
|--------|-----------------------|------------------------------------------------|
| GET    | `/api/profile`        | Full profile with communication prefs          |
| PATCH  | `/api/profile`        | Update name, phone, email, channels, quiet hrs |
| POST   | `/api/account/delete` | Delete account + all associated data           |

---

## 6. Page-by-Page Breakdown

### Onboarding (`/onboard` - `client/src/pages/onboarding.tsx`)
- Registration form: name, phone, email
- Accepts QR code via `?code=xyz` query param
- On submit, gets back a `sessionId` + `virtualPhoneNumber`
- Stores `sessionId` and `patientName` in `localStorage`
- Offers vCard download so patient can add agent as a contact

### Home / Chat (`/` - `client/src/pages/home.tsx`)
- Full chat interface with message bubbles (user = blue, agent = gray)
- Messages grouped by date, timestamps on each
- Typing indicator (bouncing dots) while waiting for response
- **Quick chips**: suggestion buttons below agent messages
- **Card messages**: medication cards, food lists with increase/decrease sections
- **Voice mode**: listening/speaking states with animated mic/waveform, hang-up button
- **Attachments**: camera, photo library, file upload (sends filename as message)
- Auto-scrolls to newest message

### Trends (`/trends` - `client/src/pages/trends.tsx`)
- **Supersaturation risk bars**: CaOx, CaP, Uric Acid with Low/Moderate/High indicators
- Color-coded gradient bars (green/yellow/red) with marker dot for current value
- **Influenceable factors**: volume, salt, calcium, oxalate, animal protein
- Each factor shows value, status (on track / needs attention / out of range), icon
- Educational footnotes (e.g. "Reducing dietary calcium can actually increase stone risk")
- Currently uses mock data (not wired to API)

### Records (`/records` - `client/src/pages/records.tsx`)
- Multi-state UI: disconnected -> provider picker -> syncing animation -> connected dashboard
- **8 health systems**: Urology of Virginia, Sentara, Epic, Cerner, Mayo, Kaiser, Cleveland Clinic, Duke
- Simulated OAuth flow (calls `/api/oauth/initiate` which seeds sample data)
- Connected view shows: lab count, med count, condition count, last synced, re-sync button
- Data transparency section: shows what is accessed (lab results, medications, conditions)
- Privacy info callout

### Settings (`/settings` - `client/src/pages/settings.tsx`)
- Editable profile fields (name, phone, email) with inline edit mode
- **Communication channels**: SMS, WhatsApp, Voice, Email toggles
- **Notification frequency**: Daily / Few times a week / Weekly
- **Quiet hours**: enable/disable with start/end time pickers
- **Pause all communications** toggle
- Health records connection status display
- Account deletion with confirmation dialog

### Navigation
- **Top bar**: hamburger menu (left) + "Stone" brand (center)
- **Bottom tabs**: Agent | Trends | Records
- **Hamburger menu**: chat history (searchable), new chat button, settings link, "Powered by MedGemma" footer

---

## 7. Authentication Flow

1. User fills onboarding form -> `POST /api/onboard`
2. Server creates patient, generates UUID `sessionId`, returns it
3. Client stores `sessionId` in `localStorage`
4. All subsequent API calls include `x-session-id: <uuid>` header
5. Server looks up patient by `sessionId` for every request
6. No password, no JWT, no OAuth for the patient-facing side

---

## 8. AI Agent (Current State)

The agent is **not yet backed by real AI**. It uses a hardcoded keyword-matching dictionary in `server/routes.ts`:

- Input containing "get started" -> welcome message + chips
- Input containing "medications" -> medication cards (Potassium Citrate, Hydrochlorothiazide)
- Input containing "what should i eat" -> food list card (increase/decrease sections)
- Input containing "show my history" -> progress summary
- Everything else -> default fallback with generic chips

The hamburger menu says "Powered by MedGemma" (placeholder for future AI integration).

---

## 9. Data Seeding

When a patient connects health records (`POST /api/oauth/initiate`), the server seeds **6 months of sample lab data** across all 13 metrics with:

- Realistic trending values (base + trend + random variation)
- Intervention markers (e.g. "Started potassium citrate", "Low-sodium diet counseling")
- Sets record counts: 12 labs, 3 medications, 2 conditions

Lab values are stored as integers (value * 100) and divided by 100 on display.

---

## 10. How to Run

### Development
```bash
npm install
npm run dev          # Express + Vite HMR on port 5000
```

### Production
```bash
npm run build        # Vite client -> dist/public/, esbuild server -> dist/index.cjs
npm start            # NODE_ENV=production node dist/index.cjs
```

### Database
```bash
npm run db:push      # Push Drizzle schema to PostgreSQL
npm run check        # TypeScript type check
```

### Environment Variables
| Variable       | Required | Description                                     |
|----------------|----------|-------------------------------------------------|
| `DATABASE_URL` | Yes      | PostgreSQL connection string (Neon serverless)  |
| `PORT`         | No       | Default: 5000                                   |
| `NODE_ENV`     | No       | "development" or "production"                   |

---

## 11. Supported Health Record Providers

| Provider ID    | Display Name              |
|----------------|---------------------------|
| `urology_va`   | Urology of Virginia       |
| `sentara`       | Sentara MyChart           |
| `epic`          | Epic MyChart              |
| `cerner`        | Cerner Patient Portal     |
| `mayo`          | Mayo Clinic MyChart       |
| `kaiser`        | Kaiser Permanente         |
| `cleveland`     | Cleveland Clinic MyChart  |
| `duke`          | Duke MyChart              |

---

## 12. Architecture Notes

- **Storage abstraction**: `IStorage` interface in `server/storage.ts` makes the DB layer swappable. Currently implemented as `DatabaseStorage` using Drizzle.
- **No foreign keys** in the schema - relations are maintained by application logic using `patientId`.
- **No real OAuth**: The records connection flow simulates an OAuth redirect by directly calling the API and seeding data.
- **No real voice**: Voice mode is a UI mockup that toggles between "listening" and "speaking" states on a timer.
- **No real file upload**: Attachments send the filename as a text message `[Attached: filename]`.
- **Session-only auth**: No login page, no password recovery. Session UUID is the only credential.

---

## 13. Key Things a New Developer Should Know

1. **Path aliases**: `@/` = `client/src/`, `@shared/` = `shared/` (configured in `tsconfig.json`)
2. **API helper**: All frontend API calls go through `apiRequest()` in `client/src/lib/queryClient.ts` which auto-adds the `x-session-id` header
3. **Trends page uses mock data** - not wired to the `/api/labs/:metric` endpoint yet
4. **Lab values are stored * 100** as integers, divided by 100 when returned from the API
5. **The AI agent is a placeholder** - keyword-matched responses, not a real LLM integration
6. **Mobile-first**: The app shell is capped at `max-width: 420px` and centered
7. **Shadcn/ui**: Components are in `client/src/components/ui/` and configured via `components.json`
8. **Build bundles selectively**: The esbuild step has an allowlist of 22 packages to bundle for faster cold starts

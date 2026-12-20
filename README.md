# SubPulse

**SubPulse** is a Personal Subscription & Renewal Burn-Rate Tracker built as a JavaScript MERN monorepo (`server/` and `client/`).

---

## Project Overview & Problem Statement

Individuals frequently lose track of recurring monthly and annual subscriptions across streaming, SaaS, cloud hosting, and fitness services. This leads to **subscription creep**, unexpected annual renewal charges, and poor visibility into true monthly cash outflow.

SubPulse solves this for single-user personal tracking by providing:
- **Immediate Spend Visibility:** Real-time MongoDB aggregation of active subscriptions into normalized monthly burn rate and projected yearly spend.
- **Proactive Renewal Alerts:** Automatic highlighting (`Due Soon` / `Overdue`) for active subscriptions renewing within 7 days.
- **One-Click Lifecycle Management:** Add, edit, search, filter, sort, pause/resume, delete, and roll forward (`Renew`) subscriptions with UTC month-end date clamping (`Jan 31` → `Feb 28`).
- **Strict Validation & Error Feedback:** Layered Express API validation returning field-level JSON errors rendered inline in the Add/Edit modal.

---

## Technology Stack

### Backend (`server/`)
- **Runtime:** Node.js v20+ (ES Modules, `"type": "module"`)
- **Framework:** Express.js (`^5.3.0`)
- **Database & ODM:** MongoDB + Mongoose (`^9.13.6`)
- **Middleware & Utilities:** `cors`, `dotenv`
- **Dev & Testing:** `nodemon`, `node:test`, `node:assert/strict`, `supertest`

### Frontend (`client/`)
- **Framework & Build Tool:** React.js (`^19.3.1`) + Vite (`^8.4.4`, JavaScript / JSX)
- **Styling & UI Components:** Tailwind CSS v4 (`@tailwindcss/vite`) + shadcn/ui (`radix-ui`, `class-variance-authority`, `cn`, `tw-animate-css`)
- **Icons:** Lucide React (`lucide-react`)

*(No TypeScript and no Redux/external state managers are used; state is managed via React hooks and a custom `useSubscriptions` hook.)*

---

## System Architecture

### Layered Backend & Frontend Data Flow
- **Backend Strict Layering:** `routes` → `controllers` → `services` → `models`. Controllers (`subscriptionController.js`) only handle HTTP orchestration and `next(err)` forwarding and never import Mongoose models directly; all queries, aggregations, and date math live in `subscriptionService.js`.
- **Testable App Separation:** `server/src/app.js` configures middleware, routes, and error handlers and exports `app` without calling `app.listen()`, allowing `supertest` to test the Express app directly while `server/src/server.js` connects to MongoDB and starts the HTTP listener.
- **Centralized Validation & Error Handling:** `validateSubscription.js` enforces 24-hex ObjectId checks and whitelisted create/update payloads; `errorHandler.js` normalizes `AppError`, Mongoose `ValidationError`, `CastError`, malformed JSON, and unhandled `500` errors.
- **Database Schema (`subscriptions` collection):** Stores `name` (1–80 chars), `category` (`Streaming` | `SaaS` | `Cloud` | `Fitness` | `Other`), `amount` (`0.01`–`100000`), `billingCycle` (`monthly` | `yearly`), `nextBillingDate` (ISO Date), `status` (`active` | `paused` | `cancelled`, default `active`), `notes` (max 200 chars), and `timestamps` (`createdAt`, `updatedAt`).
- **Frontend State Sync:** `App.jsx` coordinates UI modals and delegates data fetching/mutations to `useSubscriptions.js` → `api/subscriptions.js`. Every create, update, renewal, or deletion re-fetches both the subscription list and `/summary` so KPI cards never display stale totals.

### Project Folder Structure

```text
SubPulse/
├── Docs/
│   └── PRD.md
├── README.md
├── .gitignore
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── src/
│   │   ├── app.js                         # Express app setup (exported for supertest)
│   │   ├── server.js                      # DB connection + app.listen()
│   │   ├── config/
│   │   │   └── db.js                      # Mongoose connection helper (local + Atlas SRV DNS)
│   │   ├── models/
│   │   │   └── Subscription.js            # Mongoose schema & enum constants
│   │   ├── services/
│   │   │   └── subscriptionService.js     # CRUD, aggregation, UTC rollover math
│   │   ├── controllers/
│   │   │   └── subscriptionController.js  # HTTP req/res orchestration
│   │   ├── routes/
│   │   │   └── subscriptionRoutes.js      # Express router definitions
│   │   └── middleware/
│   │       ├── validateSubscription.js    # Body & ObjectId validation
│   │       └── errorHandler.js            # Centralized error & 404 handlers
│   └── tests/
│       ├── health.test.js                 # GET /api/health test
│       └── subscription.test.js           # Integration & unit tests (node:test + supertest)
└── client/
    ├── package.json
    ├── vite.config.js
    ├── jsconfig.json
    ├── components.json
    ├── .env.example
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx                        # Main dashboard layout & modal coordination
        ├── index.css                      # Tailwind CSS & shadcn/ui theme tokens
        ├── lib/
        │   └── utils.js                   # cn helper, enums, currency/UTC date formatters
        ├── api/
        │   └── subscriptions.js           # Fetch API wrapper & ApiError
        ├── hooks/
        │   └── useSubscriptions.js        # Filtering, fetching, and mutation sync
        └── components/
            ├── ui/                        # shadcn/ui primitives (Button, Card, Badge, Input, Select, Dialog, Table)
            ├── KpiCards.jsx               # Monthly Burn, Yearly Projection, Renewing in 7 Days
            ├── FilterBar.jsx              # Search, Status, Category, Sort controls
            ├── SubscriptionList.jsx       # Responsive table/cards, badges, quick actions
            └── SubscriptionModal.jsx      # Reusable Add/Edit modal with inline API errors
```

---

## Prerequisites

- **Node.js** v20+ (verified with v24.16.0)
- **npm** v10+ (verified with v11.13.0)
- **MongoDB** — either:
  - A local MongoDB instance listening on `127.0.0.1:27017`, or
  - A **MongoDB Atlas** cluster (`mongodb+srv://...`) with your IP allowlisted and a database user configured.

---

## Installation

Clone the repository and install dependencies separately in `server/` and `client/`:

```bash
git clone <repository-url>
cd SubPulse

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

---

## Environment Variable Configuration

Create local `.env` files from the tracked `.env.example` templates before running the application (`.env` files are excluded by `.gitignore`).

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env`:

| Variable | Required | Default Fallback | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | No | `5000` | Port the Express server listens on |
| `MONGODB_URI` | Yes | `mongodb://127.0.0.1:27017/subpulse` | Local MongoDB or MongoDB Atlas connection string |
| `CLIENT_ORIGIN` | No | `http://localhost:5173` | Allowed CORS origin for the Vite frontend |
| `MONGODB_TEST_URI` | No | `mongodb://127.0.0.1:27017/subpulse_test` | Dedicated test database used by `subscription.test.js` |

Example (`server/.env` for local MongoDB):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/subpulse
CLIENT_ORIGIN=http://localhost:5173
```

**MongoDB Atlas note:** When using an Atlas `mongodb+srv://` URI, include the `/subpulse` database name before `?retryWrites=true&w=majority` and URL-encode any special characters in the password (`@`, `#`, `$`, `%`, `!`, `/`, `:`). `server/src/config/db.js` automatically configures public DNS resolvers (`8.8.8.8`, `1.1.1.1`) for `mongodb+srv://` URIs to prevent `querySrv ECONNREFUSED` errors on Windows.

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:

| Variable | Required | Default Fallback | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | No | `http://localhost:5000/api` | Base URL for backend API requests |

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## Running the Application

Run the backend and frontend in two separate terminals:

### 1. Start the Backend (`server/`)
```bash
cd server

# Development mode (auto-reload with nodemon)
npm run dev

# Production mode
npm start
```
Verify backend health at `GET http://localhost:5000/api/health` (`{ "success": true, "data": { "status": "ok" } }`).

### 2. Start the Frontend (`client/`)
```bash
cd client

# Development server (http://localhost:5173)
npm run dev

# Production build & local preview
npm run build
npm run preview
```

---

## API Documentation

**Base URL:** `/api/subscriptions` (plus `GET /api/health`)  
**Content-Type:** `application/json`

### Standardized Response Formats

**Success:**
```json
{
  "success": true,
  "data": {}
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "message": "Validation failed",
    "code": "VALIDATION_ERROR",
    "details": {
      "amount": "Amount must be greater than 0"
    }
  }
}
```

Common error codes: `400 VALIDATION_ERROR`, `400 INVALID_ID`, `400 INVALID_STATUS`, `400 INVALID_JSON`, `404 NOT_FOUND`, `500 INTERNAL_ERROR`.

### Endpoints

#### 1. List Subscriptions — `GET /api/subscriptions`
Optional query parameters:
- `status`: `active` | `paused` | `cancelled` (`all` or omit for all statuses)
- `category`: `Streaming` | `SaaS` | `Cloud` | `Fitness` | `Other` (`all` or omit for all categories)
- `search`: Case-insensitive partial match on `name` (regex special characters are escaped)
- `sort`: `nextBillingDate` (default, ascending) | `-amount` (high to low) | `amount` (low to high)

**Response:** `200 OK` with `data: Subscription[]`.

#### 2. Get Spend Summary — `GET /api/subscriptions/summary`
Aggregates **`active` subscriptions only** (`paused` and `cancelled` are excluded):
- `monthlyBurn`: Sum of monthly `amount` + yearly `amount / 12` (rounded to 2 decimals)
- `yearlyProjection`: Sum of monthly `amount * 12` + yearly `amount` (rounded to 2 decimals)
- `activeCount`: Total count where `status === "active"`
- `dueSoonCount`: Active subscriptions with `nextBillingDate` from start of today (UTC) through `+7` days (inclusive)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "monthlyBurn": 64.99,
    "yearlyProjection": 779.88,
    "activeCount": 5,
    "dueSoonCount": 2
  }
}
```

#### 3. Get Single Subscription — `GET /api/subscriptions/:id`
**Response:** `200 OK` with `data: Subscription`, `400 INVALID_ID`, or `404 NOT_FOUND`.

#### 4. Create Subscription — `POST /api/subscriptions`
**Request Body:**
```json
{
  "name": "Netflix",
  "category": "Streaming",
  "amount": 15.99,
  "billingCycle": "monthly",
  "nextBillingDate": "2026-01-31",
  "status": "active",
  "notes": "Family 4K plan"
}
```
- Required: `name` (1–80 chars), `category`, `amount` (`0.01`–`100000`), `billingCycle`, `nextBillingDate` (valid ISO date)
- Optional: `status` (defaults to `"active"`), `notes` (max 200 chars, defaults to `""`)

**Response:** `201 Created` with created `Subscription`, or `400 VALIDATION_ERROR` with field-level `error.details`.

#### 5. Update Subscription — `PATCH /api/subscriptions/:id`
Accepts a partial object containing one or more allowed fields (`name`, `category`, `amount`, `billingCycle`, `nextBillingDate`, `status`, `notes`) and runs schema validators.

**Response:** `200 OK` with updated `Subscription`, `400` on invalid ID/data, or `404 NOT_FOUND`.

#### 6. Renew Subscription — `POST /api/subscriptions/:id/renew`
Advances `nextBillingDate` in UTC by 1 calendar month (`monthly`) or 1 calendar year (`yearly`) with month-end clamping (`2026-01-31` → `2026-02-28`, `2024-02-29` → `2025-02-28`). Rejects `cancelled` subscriptions with `400 INVALID_STATUS` (`"Cannot renew a cancelled subscription"`).

**Response:** `200 OK` with updated `Subscription`, `400`, or `404 NOT_FOUND`.

#### 7. Delete Subscription — `DELETE /api/subscriptions/:id`
**Response:** `200 OK` with `{ "success": true, "data": { "id": "<deletedId>" } }`, `400 INVALID_ID`, or `404 NOT_FOUND`.

---

## Automated Testing & Verification

### Backend Tests (`server/`)
Ensure MongoDB is running (or set `MONGODB_TEST_URI`), then run:

```bash
cd server
npm test
```

> **Note:** `subscription.test.js` connects to `MONGODB_TEST_URI` (default `mongodb://127.0.0.1:27017/subpulse_test`) and deletes all documents in the `subscriptions` collection before and after tests. Keep `MONGODB_TEST_URI` separate from your production `MONGODB_URI`.

The suite runs **8 tests across 2 files** using Node's native `node:test` runner, `node:assert/strict`, and `supertest`:
- `tests/health.test.js`: Verifies `GET /api/health` returns `200` with `{ success: true, data: { status: "ok" } }`.
- `tests/subscription.test.js`: Covers subscription creation & fetching, field-level `400` validation errors, malformed ID `400` & missing ID `404` responses, active-only `/summary` aggregation, UTC month-end & leap-year `/renew` rollover + cancelled blocking, regex-escaped search/filtering/sorting, partial `PATCH` updates, and `DELETE`.

### Frontend Build Check (`client/`)
```bash
cd client
npm run build
```

---

## Application Screenshots

> **Status:** Screenshot image files have not yet been captured and committed to the repository (suggested location: `Docs/screenshots/`).

Once the backend and frontend are running locally (`http://localhost:5173`), capture and add screenshots covering these three states:
1. **Dashboard View** — KPI cards (`Monthly Burn`, `Yearly Projection`, `Renewing in 7 Days`), `FilterBar`, and populated `SubscriptionList` showing `Due Soon` / `Overdue` badges.
2. **Add / Edit Modal** — `SubscriptionModal` dialog form with category, billing cycle, date picker, status, and notes fields.
3. **Validation / Error State** — Inline field-level validation messages returned from `error.details` inside `SubscriptionModal` (e.g., empty name or negative amount).

---

## Known Limitations

- **Single-User Only:** No authentication, authorization, login screens, or `User` model (per PRD v1.0.0 MVP scope).
- **Single Currency:** All amounts assume `USD` (`$`) formatted to 2 decimal places; multi-currency conversion is not supported.
- **No Automated Alerts or Billing Integrations:** No email/push reminders, background cron jobs, payment gateway syncing, or file uploads.
- **Native Delete Confirmation:** Uses browser `window.confirm` for delete confirmation rather than a custom confirmation dialog.
- **No Automated Browser E2E Suite:** Automated `npm test` coverage applies to the backend API and business logic; the React frontend is verified via `npm run build` and manual browser testing.

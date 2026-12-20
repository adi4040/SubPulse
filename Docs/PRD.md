# Product Requirements Document (PRD): SubPulse

| Metadata | Details |
| :--- | :--- |
| **Product Name** | SubPulse — Personal Subscription & Renewal Burn-Rate Tracker |
| **Version** | 1.0.0 (MVP) |
| **Target Build Time** | 2 Hours |
| **Tech Stack** | MERN (MongoDB, Express.js, React.js + Vite + Tailwind CSS + shadcn/ui, Node.js) |
| **Target Audience** | Individual users tracking personal recurring expenses |
| **Primary Goal** | Deliver a clean, production-grade full-stack MERN application with real business logic, strict validation, and automated tests. |

---

## 1. Problem Statement & Objectives

### 1.1 Problem Statement
Individuals frequently lose track of recurring monthly and annual subscriptions (streaming, SaaS, cloud hosting, fitness). This leads to "subscription creep," unexpected annual charges, and a lack of visibility into true monthly cash outflow.

### 1.2 Product Objectives
1. **Visibility:** Provide an immediate, real-time calculation of normalized monthly burn rate and projected yearly spend.
2. **Proactive Tracking:** Highlight subscriptions renewing within the next 7 days.
3. **Lifecycle Management:** Allow users to add, edit, pause, cancel, delete, and roll forward (renew) subscriptions in one click.
4. **Engineering Excellence:** Demonstrate clean layered architecture (`routes -> controllers -> services -> models`), centralized error handling, and verifiable edge-case testing.

---

## 2. Scope Definition

### 2.1 In-Scope (MUST Build)
* **Single-User Dashboard:** Immediate access to the dashboard without login/signup.
* **Subscription CRUD:** Create, Read (with search, filter, sort), Update, and Delete subscriptions.
* **Spend Analytics (`/summary`):** Real-time aggregation of active subscriptions into Monthly Burn, Yearly Projection, Active Count, and Due Soon (within 7 days) Count.
* **One-Click Renewal (`/renew`):** Advances `nextBillingDate` by 1 month or 1 year with proper calendar month-end clamping.
* **Status Management:** Toggle subscriptions between `active`, `paused`, and `cancelled`.
* **Validation & Error Handling:** Strict backend validation with structured JSON error responses rendered inline in the React UI.
* **Automated API Testing:** Integration tests using Node's built-in `node:test` runner and `supertest`.

### 2.2 Out-of-Scope / Non-Goals (DO NOT Build)
> **CRITICAL AGENT GUARDRAIL:** Do not implement any of the following features. They will bloat the codebase and violate the 2-hour scope.
* **No Authentication / Authorization:** No JWT, OAuth, Passport, login screens, or `User` models.
* **No Multi-Currency Support:** Assume a single currency (`USD` / `$`) formatted to 2 decimal places.
* **No Email / Push Notifications:** No Nodemailer, cron jobs, or background workers.
* **No Payment Gateway Integration:** No Stripe, Razorpay, or bank syncing.
* **No File Uploads / Avatars:** Use category badges/icons only.
* **No TypeScript:** Use clean, modern JavaScript (ES Modules or CommonJS, consistent per workspace).
* **No Redux / Complex State Managers:** Use React `useState`, `useEffect`, and a lightweight custom hook (`useSubscriptions`).

---

## 3. System Architecture & Folder Structure

The project uses a clean two-folder monorepo structure (`server/` and `client/`).

```text
subpulse/
├── README.md
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── src/
│   │   ├── app.js                  # Express app setup (exported for supertest)
│   │   ├── server.js               # DB connection + app.listen()
│   │   ├── config/
│   │   │   └── db.js               # Mongoose connection helper
│   │   ├── models/
│   │   │   └── Subscription.js     # Mongoose schema & model
│   │   ├── services/
│   │   │   └── subscriptionService.js  # Business logic, aggregation, date rollover
│   │   ├── controllers/
│   │   │   └── subscriptionController.js # HTTP req/res orchestration only
│   │   ├── routes/
│   │   │   └── subscriptionRoutes.js   # Express router definitions
│   │   └── middleware/
│   │       ├── validateSubscription.js # Request body & ObjectId validation
│   │       └── errorHandler.js         # Centralized error handling middleware
│   └── tests/
│       └── subscription.test.js    # Integration & unit tests (node:test + supertest)
└── client/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    ├── .env.example
    └── src/
        ├── main.jsx
        ├── App.jsx                 # Main dashboard layout & state coordination
        ├── index.css               # Tailwind CSS directives & shadcn/ui theme variables
        ├── lib/
        │   └── utils.js            # shadcn/ui class name utilities (cn)
        ├── api/
        │   └── subscriptions.js    # Fetch/Axios API client wrapper
        ├── hooks/
        │   └── useSubscriptions.js # Data fetching, filtering, and mutation state
        └── components/
            ├── ui/                 # shadcn/ui components (Button, Card, Dialog, Input, Select, Badge, Table)
            ├── KpiCards.jsx        # 3 summary metric cards
            ├── FilterBar.jsx       # Search, Status filter, Category filter, Sort
            ├── SubscriptionList.jsx # Table/card list with Due Soon badges & actions
            └── SubscriptionModal.jsx # Reusable Add/Edit modal with inline errors
```

### 3.1 Environment Variables
* `server/.env`:
  * `PORT=5000`
  * `MONGODB_URI=mongodb://127.0.0.1:27017/subpulse`
  * `CLIENT_ORIGIN=http://localhost:5173`
* `client/.env`:
  * `VITE_API_BASE_URL=http://localhost:5000/api`

---

## 4. Data Model & Database Schema

### 4.1 Collection: `subscriptions` (`Subscription` Model)

| Field | Type | Required | Constraints / Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Auto | MongoDB default | Unique identifier |
| `name` | String | Yes | `trim: true`, `minlength: 1`, `maxlength: 80` | Service name (e.g., "Netflix") |
| `category` | String | Yes | Enum: `['Streaming', 'SaaS', 'Cloud', 'Fitness', 'Other']` | Expense category |
| `amount` | Number | Yes | `min: 0.01`, `max: 100000` | Cost per billing cycle |
| `billingCycle` | String | Yes | Enum: `['monthly', 'yearly']` | Recurrence interval |
| `nextBillingDate` | Date | Yes | Valid ISO Date | Next scheduled charge date |
| `status` | String | Yes | Enum: `['active', 'paused', 'cancelled']`, default: `'active'` | Current lifecycle state |
| `notes` | String | No | `trim: true`, `maxlength: 200`, default: `''` | Optional user notes |
| `createdAt` | Date | Auto | `timestamps: true` | Creation timestamp |
| `updatedAt` | Date | Auto | `timestamps: true` | Last update timestamp |

---

## 5. API Contract & Business Logic

**Base URL:** `/api/subscriptions`  
**Content-Type:** `application/json`

### 5.1 Standardized Response Formats

**Success Response:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error Response:**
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

### 5.2 Endpoints

#### 1. List Subscriptions
* **Method & Path:** `GET /api/subscriptions`
* **Query Parameters (all optional):**
  * `status`: `active` | `paused` | `cancelled` (omit or `all` for no filter)
  * `category`: `Streaming` | `SaaS` | `Cloud` | `Fitness` | `Other`
  * `search`: Case-insensitive partial match on `name` (escape regex special characters)
  * `sort`: `nextBillingDate` (default, ascending) | `-amount` (highest cost first) | `amount` (lowest cost first)
* **Response:** `200 OK` with `data: Subscription[]`

#### 2. Get Spend Summary
* **Method & Path:** `GET /api/subscriptions/summary`
* **Business Logic (MongoDB Aggregation or Service Calculation on `status: 'active'` ONLY):**
  * Exclude `paused` and `cancelled` subscriptions from all spend calculations.
  * **Monthly Burn (`monthlyBurn`):** Sum of `amount` for `monthly` items + Sum of `(amount / 12)` for `yearly` items. Round to 2 decimal places.
  * **Yearly Projection (`yearlyProjection`):** Sum of `(amount * 12)` for `monthly` items + Sum of `amount` for `yearly` items. Round to 2 decimal places.
  * **Active Count (`activeCount`):** Total count of documents where `status === 'active'`.
  * **Due Soon Count (`dueSoonCount`):** Count of `active` subscriptions where `nextBillingDate` is between `now` (start of today UTC) and `now + 7 days` (inclusive).
* **Response:** `200 OK`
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

#### 3. Create Subscription
* **Method & Path:** `POST /api/subscriptions`
* **Request Body:** `{ name, category, amount, billingCycle, nextBillingDate, status?, notes? }`
* **Response:** `201 Created` with created `Subscription` object.
* **Errors:** `400 Bad Request` with field-level `details` map if validation fails.

#### 4. Update Subscription
* **Method & Path:** `PATCH /api/subscriptions/:id`
* **Request Body:** Partial update of any allowed fields (`name`, `category`, `amount`, `billingCycle`, `nextBillingDate`, `status`, `notes`).
* **Validation:** Must run schema validators (`runValidators: true`). Reject invalid MongoDB ObjectId with `400` or `404`.
* **Response:** `200 OK` with updated `Subscription` object.
* **Errors:** `404 Not Found` if ID does not exist; `400 Bad Request` on invalid data.

#### 5. Renew Subscription (Roll Forward Date)
* **Method & Path:** `POST /api/subscriptions/:id/renew`
* **Business Logic:**
  * Fetch subscription by `:id`. Return `404` if not found.
  * Reject with `400` if `status === 'cancelled'` ("Cannot renew a cancelled subscription").
  * Calculate new `nextBillingDate` from the existing `nextBillingDate`:
    * If `billingCycle === 'monthly'`: Add 1 calendar month.
    * If `billingCycle === 'yearly'`: Add 1 calendar year.
  * **CRITICAL EDGE CASE (Month-End Clamping):**
    * Standard JS `date.setMonth(date.getMonth() + 1)` overflows `Jan 31` into `Mar 2/3`. **DO NOT** let this happen.
    * **Required Algorithm:**
      1. Extract `year`, `month`, `day` in UTC.
      2. Compute `targetYear` and `targetMonth`.
      3. Find `maxDayInTargetMonth = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate()`.
      4. Set `clampedDay = Math.min(day, maxDayInTargetMonth)`.
      5. Construct `new Date(Date.UTC(targetYear, targetMonth, clampedDay))`.
    * Example: `2026-01-31` + 1 month $\rightarrow$ `2026-02-28`. `2024-02-29` + 1 year $\rightarrow$ `2025-02-28`.
  * Save and return `200 OK` with the updated `Subscription`.

#### 6. Delete Subscription
* **Method & Path:** `DELETE /api/subscriptions/:id`
* **Response:** `200 OK` with `{ "success": true, "data": { "id": "<deletedId>" } }`.
* **Errors:** `404 Not Found` if ID does not exist.

---

## 6. Frontend UI/UX Specifications

### 6.1 Visual Design & Layout
* **UI Styling & Components:** Built using **Tailwind CSS** and **shadcn/ui** components (e.g., Card, Button, Badge, Input, Select, Dialog, Table).
* **Aesthetic:** Clean, modern SaaS dashboard (light mode, neutral slate/gray background `#F8FAFC`, white cards with subtle borders, indigo/blue primary accent).
* **Responsive:** Cleanly usable on desktop (`1280px+`) and tablet/mobile viewports.

### 6.2 Page Sections (Top to Bottom)
1. **Header Bar:**
   * App title (`SubPulse`) + brief subtitle (`Subscription & Burn-Rate Tracker`).
   * Primary CTA button: `+ Add Subscription` (opens `SubscriptionModal` in Create mode).
2. **KPI Cards Row (`KpiCards.jsx`):**
   * 3 equal-width cards powered by `GET /api/subscriptions/summary`:
     1. **Monthly Burn:** Formatted `$XX.XX / mo`
     2. **Yearly Projection:** Formatted `$XXX.XX / yr`
     3. **Renewing in 7 Days:** Count of `dueSoonCount` (highlighted in amber if `> 0`) + subtitle showing `activeCount` active subscriptions.
3. **Filter & Search Bar (`FilterBar.jsx`):**
   * Text input: Search by subscription name.
   * Dropdown: Status (`All`, `Active`, `Paused`, `Cancelled`).
   * Dropdown: Category (`All`, `Streaming`, `SaaS`, `Cloud`, `Fitness`, `Other`).
   * Dropdown: Sort (`Next Billing Date`, `Cost: High to Low`, `Cost: Low to High`).
4. **Subscription List (`SubscriptionList.jsx`):**
   * Displays each subscription with:
     * Name + optional notes preview.
     * Category pill badge.
     * Cost + cycle (e.g., `$15.99 / mo`).
     * Next Billing Date formatted clearly (e.g., `Jan 31, 2026`).
     * **Due Soon Badge:** If `status === 'active'` and `nextBillingDate` is within 7 days (or overdue), render an amber/red warning badge (`Due Soon` / `Overdue`).
     * Status badge (`Active` = green, `Paused` = amber, `Cancelled` = gray).
     * **Quick Actions:**
       * `Renew` button (calls `POST /:id/renew`, disabled if `cancelled`).
       * `Pause` / `Resume` toggle button (calls `PATCH /:id` toggling `active` $\leftrightarrow$ `paused`).
       * `Edit` button (opens `SubscriptionModal` pre-filled).
       * `Delete` button (with a simple `window.confirm` before calling `DELETE /:id`).
   * **States:**
     * Loading skeleton/spinner while fetching.
     * Clean Empty State ("No subscriptions found. Add your first subscription to track your burn rate.") with CTA button.
     * Dismissible error banner if an API call fails.
5. **Add/Edit Modal (`SubscriptionModal.jsx`):**
   * Controlled form for `name`, `category`, `amount`, `billingCycle`, `nextBillingDate` (`<input type="date">`), `status`, and `notes`.
   * Displays **inline field-level errors** returned from `error.details` by the Express API.
   * Disables submit button while saving (`Saving...`).
   * On success: closes modal and refreshes both the subscription list and `/summary` KPIs.

---

## 7. Error Handling & Validation Requirements

1. **Centralized Express Error Handler (`errorHandler.js`):**
   * Must catch Mongoose `ValidationError` $\rightarrow$ `400 Bad Request` with field-level `details`.
   * Must catch Mongoose `CastError` (invalid ObjectId) $\rightarrow$ `400 Bad Request` (`INVALID_ID`).
   * Must catch custom `AppError` (e.g., `404 Not Found`) $\rightarrow$ exact status code and message.
   * Fallback for unhandled errors $\rightarrow$ `500 Internal Server Error` (do not leak stack traces in production).
2. **Async Error Handling:** Wrap controller logic in `try/catch` and pass errors to `next(err)`.
3. **CORS & JSON Parsing:** Configure `cors({ origin: process.env.CLIENT_ORIGIN })` and `express.json()` in `app.js`.

---

## 8. Testing & Verification Plan

Write automated integration tests in `server/tests/subscription.test.js` using Node's native `node:test` and `node:assert/strict` alongside `supertest` (pointed at a dedicated test database, e.g., `subpulse_test`, cleaned before/after tests).

### Required Test Cases
1. **Create & Fetch:** `POST /api/subscriptions` returns `201`, and `GET /api/subscriptions` returns the created record.
2. **Validation Failure:** `POST /api/subscriptions` with negative `amount` (`-5`) or missing `name` returns `400` with `error.details`.
3. **Invalid ID / Not Found:** `GET`/`PATCH`/`DELETE` with malformed ID returns `400`; valid non-existent ObjectId returns `404`.
4. **Summary Calculation Accuracy:** Seed 1 active monthly (`$10`), 1 active yearly (`$120`), and 1 paused monthly (`$50`). Assert `GET /api/subscriptions/summary` returns `monthlyBurn: 20`, `yearlyProjection: 240`, `activeCount: 2` (confirming paused item is excluded).
5. **Date Rollover Edge Case:** Create a monthly subscription with `nextBillingDate: '2026-01-31'`. Call `POST /api/subscriptions/:id/renew`. Assert new `nextBillingDate` is `2026-02-28` (not March).

---

## 9. Agent Guardrails & Implementation Rules

To ensure clean, maintainable code without scope creep:
1. **Strict Layering:** Controllers must NEVER import Mongoose models directly; all DB queries live in `subscriptionService.js`.
2. **No Hardcoded Secrets:** Always read `MONGODB_URI` and `PORT` from `process.env` with safe local fallbacks.
3. **Export `app` Separately:** Keep `app.js` free of `app.listen()` so `supertest` can import `app` without port conflicts.
4. **Keep UI Dependencies Minimal:** Use React, Tailwind CSS, shadcn/ui components (with their standard lightweight primitives/utilities and `lucide-react` icons). Do not install heavy UI component libraries (MUI, AntD, Chakra).
5. **Refresh Summary on Every Mutation:** Whenever a subscription is created, updated, renewed, or deleted in React, re-fetch both the list and `/summary` so KPI cards never show stale data.
# SubPulse

**SubPulse** is a Personal Subscription & Renewal Burn-Rate Tracker built as a JavaScript MERN monorepo (`server/` and `client/`).

---

## Features

- **Real-Time Burn Analytics:** Normalized monthly burn rate, yearly spend projection, active count, and subscriptions renewing within 7 days.
- **Subscription CRUD & Lifecycle:** Create, search, filter (status & category), sort, edit, pause/resume, and delete subscriptions.
- **One-Click Renewal:** Rolls `nextBillingDate` forward by 1 month or 1 year in UTC with month-end clamping (`Jan 31` → `Feb 28`).
- **Validation & Error Handling:** Strict backend validation with field-level JSON errors rendered inline in the Add/Edit modal.

---

## Technology Stack

### Backend (`server/`)
- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js
- **Database & ODM:** MongoDB + Mongoose
- **Middleware & Utilities:** `cors`, `dotenv`
- **Dev & Testing:** `nodemon`, `node:test`, `supertest`

### Frontend (`client/`)
- **Framework & Build Tool:** React.js + Vite (JavaScript / JSX)
- **Styling & UI Components:** Tailwind CSS + shadcn/ui
- **Icons:** Lucide React

---

## Project Folder Structure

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
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── models/
│   │   │   └── Subscription.js
│   │   ├── services/
│   │   │   └── subscriptionService.js
│   │   ├── controllers/
│   │   │   └── subscriptionController.js
│   │   ├── routes/
│   │   │   └── subscriptionRoutes.js
│   │   └── middleware/
│   │       ├── validateSubscription.js
│   │       └── errorHandler.js
│   └── tests/
│       ├── health.test.js
│       └── subscription.test.js
└── client/
    ├── package.json
    ├── vite.config.js
    ├── jsconfig.json
    ├── components.json
    ├── .env.example
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── lib/
        │   └── utils.js
        ├── api/
        │   └── subscriptions.js
        ├── hooks/
        │   └── useSubscriptions.js
        └── components/
            ├── ui/
            ├── KpiCards.jsx
            ├── FilterBar.jsx
            ├── SubscriptionList.jsx
            └── SubscriptionModal.jsx
```

---

## Prerequisites

- **Node.js** (v20+ recommended; verified with v24)
- **npm** (v10+ recommended)
- **MongoDB** (local MongoDB instance listening on `127.0.0.1:27017`)

---

## Installation

Install dependencies separately for the backend and frontend workspaces:

```bash
# Backend dependencies
cd server
npm install

# Frontend dependencies
cd ../client
npm install
```

---

## Environment Variables

Create `.env` files from the provided `.env.example` templates before running the apps.

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/subpulse
CLIENT_ORIGIN=http://localhost:5173
```

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## Running the Application

### Start the Backend
From the `server/` directory:

```bash
# Development mode (auto-reload with nodemon)
npm run dev

# Production mode
npm start
```

### Start the Frontend
From the `client/` directory:

```bash
npm run dev
```

Vite serves the dashboard at `http://localhost:5173`, talking to the backend at `http://localhost:5000/api`.

---

## API Endpoints

- `GET /api/health` — Backend health check
- `GET /api/subscriptions` — List subscriptions (`status`, `category`, `search`, `sort`)
- `GET /api/subscriptions/summary` — Active burn summary (`monthlyBurn`, `yearlyProjection`, `activeCount`, `dueSoonCount`)
- `GET /api/subscriptions/:id` — Fetch a single subscription
- `POST /api/subscriptions` — Create a subscription
- `PATCH /api/subscriptions/:id` — Update a subscription
- `POST /api/subscriptions/:id/renew` — Roll `nextBillingDate` forward
- `DELETE /api/subscriptions/:id` — Delete a subscription

---

## Running Backend Tests

From the `server/` directory (with MongoDB running on `127.0.0.1:27017`):

```bash
npm test
```

Runs integration and unit tests using Node's built-in `node:test` runner and `supertest`.

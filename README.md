# SubPulse

**SubPulse** is a Personal Subscription & Renewal Burn-Rate Tracker built as a two-folder JavaScript MERN monorepo (`server/` and `client/`).

> **Current Status:** Initial project scaffold with Express health-check API (`GET /api/health`) and React + Tailwind CSS + shadcn/ui placeholder frontend.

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
│   │   ├── services/
│   │   ├── controllers/
│   │   ├── routes/
│   │   └── middleware/
│   └── tests/
│       └── health.test.js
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
        ├── hooks/
        └── components/
            └── ui/
```

---

## Prerequisites

- **Node.js** (v20+ recommended; verified with v24)
- **npm** (v10+ recommended)
- **MongoDB** (local MongoDB instance or Docker container listening on `127.0.0.1:27017`)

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

The backend exposes a health-check endpoint at `GET http://localhost:5000/api/health`.

### Start the Frontend
From the `client/` directory:

```bash
npm run dev
```

Vite serves the frontend at `http://localhost:5173`.

---

## Running Backend Tests

From the `server/` directory:

```bash
npm test
```

Runs integration tests using Node's built-in `node:test` runner and `supertest`.

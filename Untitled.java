# Task: Understand PRD and Initialize SubPulse Project

You are working on a project named **SubPulse**, a Personal Subscription & Renewal Burn-Rate Tracker.

Before writing any code, I want you to understand the project requirements and initialize the application according to the provided PRD.

## PHASE 1: Understand the PRD

First, locate the `Docs/` folder in the repository.

Find the SubPulse Product Requirements Document (PRD) stored inside it.

Read the entire PRD carefully, including:
- Product overview and problem statement.
- Functional and non-functional requirements.
- Technology stack.
- Project architecture and folder structure.
- Database requirements.
- API contract.
- Frontend requirements.
- Validation and error-handling requirements.
- Testing requirements.
- Agent guardrails.

Treat this PRD as the primary source of truth throughout development.

Do not make assumptions or introduce features that are not required by the PRD.

If the PRD cannot be located or multiple conflicting versions exist, report the issue before proceeding.

## PHASE 2: Inspect the Existing Workspace

Before making modifications:

1. Inspect the existing repository structure.
2. Identify existing files and configurations.
3. Check the installed Node.js and npm versions.
4. Check whether Git is already initialized.
5. Identify any existing dependencies or project configurations.

Do not overwrite existing files blindly.

Preserve the `Docs/` folder and its contents.

## PHASE 3: Prepare the Project Architecture

Initialize the application using the following technology stack:

**Backend:**
- Node.js
- Express.js
- MongoDB
- Mongoose

**Frontend:**
- React.js
- Vite
- Tailwind CSS
- shadcn/ui
- Lucide React icons

**Language:**
- Modern JavaScript.
- Use ES Modules consistently across the application.
- Do not use TypeScript.

Follow the two-folder monorepo architecture specified in the PRD.

The expected project structure is:

```text
SubPulse/
│
├── Docs/
│   └── PRD
│
├── README.md
├── .gitignore
│
├── server/
│   ├── package.json
│   ├── .env.example
│   │
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   │
│   │   ├── config/
│   │   │   └── db.js
│   │   │
│   │   ├── models/
│   │   │
│   │   ├── services/
│   │   │
│   │   ├── controllers/
│   │   │
│   │   ├── routes/
│   │   │
│   │   └── middleware/
│   │
│   └── tests/
│
└── client/
    ├── package.json
    ├── vite.config.js
    ├── components.json
    ├── .env.example
    ├── index.html
    │
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        │
        ├── lib/
        │   └── utils.js
        │
        ├── api/
        │
        ├── hooks/
        │
        └── components/
            └── ui/
```

You may introduce small supporting configuration files when necessary, but do not deviate from the overall architecture.

## PHASE 4: Initialize the Backend

Inside `server/`:

1. Initialize a Node.js project.
2. Configure ES Modules using `"type": "module"`.
3. Install the required dependencies:
   - express
   - mongoose
   - cors
   - dotenv

4. Install development dependencies:
   - nodemon
   - supertest

5. Configure the following scripts:

```json
{
  "scripts": {
    "dev": "nodemon src/server.js",
    "start": "node src/server.js",
    "test": "node --test"
  }
}
```

6. Create the following base files:

**src/app.js**
- Initialize Express.
- Configure JSON body parsing.
- Configure CORS using CLIENT_ORIGIN.
- Export the Express application.
- Do NOT call app.listen() here.

**src/server.js**
- Load environment variables.
- Connect to MongoDB.
- Start the Express server using the configured PORT.

**src/config/db.js**
- Create a reusable Mongoose connection helper.
- Read MONGODB_URI from environment variables.
- Handle database connection failures appropriately.

Do not implement subscription routes, controllers, services, models, or business logic yet.

A simple health-check endpoint (`GET /api/health`) is sufficient for verifying the backend setup.

## PHASE 5: Initialize the Frontend

Inside `client/`:

1. Initialize a React application using Vite.
2. Use JavaScript and JSX, not TypeScript.
3. Configure Tailwind CSS using a setup compatible with the selected Tailwind version.
4. Initialize shadcn/ui.

Important shadcn/ui configuration:
- Use JavaScript mode (`tsx: false`).
- Configure the `@` import alias to point to `src/`.
- Configure the CSS file and theme variables correctly.
- Use lightweight standard shadcn/ui primitives.

Prepare the following components and supporting structure:

- `src/main.jsx`
- `src/App.jsx`
- `src/index.css`
- `src/lib/utils.js`
- `src/api/`
- `src/hooks/`
- `src/components/ui/`

Add the standard shadcn/ui components that the PRD expects:

- Button
- Card
- Badge
- Input
- Select
- Dialog
- Table

Install Lucide React for icons.

Keep the frontend lightweight.

For now, `App.jsx` should contain only a simple SubPulse placeholder screen to verify that React and Tailwind are working.

Do not build the actual dashboard yet.

## PHASE 6: Environment Configuration

Create the following files.

**server/.env.example**

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/subpulse
CLIENT_ORIGIN=http://localhost:5173
```

**client/.env.example**

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Never commit actual `.env` files or hardcoded secrets.

Keep environment examples tracked in Git.

## PHASE 7: Create .gitignore

Create a root-level `.gitignore`.

It must exclude:

- node_modules/
- .env files
- Build output directories such as dist/
- Coverage reports
- Log files
- Operating system-generated files such as .DS_Store and Thumbs.db
- IDE-specific temporary files

Important:
- Do not ignore `.env.example`.
- Do not ignore source files or the Docs folder.

Check whether Git is already initialized. If not, initialize Git at the project root.

Do not create any commits.

## PHASE 8: README Documentation

Create a basic root-level README.md containing:

1. Project name and description.
2. Technology stack.
3. Project folder structure.
4. Prerequisites.
5. Installation instructions.
6. Environment variable configuration.
7. Instructions to start the backend.
8. Instructions to start the frontend.
9. Instructions to run backend tests.

Do not document features that have not been implemented.

## PHASE 9: Verification

After initializing the project, verify the setup.

**Backend checks:**
- Dependencies install successfully.
- Server starts successfully.
- MongoDB connection works when a local MongoDB instance is available.
- Health-check endpoint returns a successful JSON response.

**Frontend checks:**
- Dependencies install successfully.
- Vite starts successfully.
- React application renders.
- Tailwind CSS classes work.
- shadcn/ui components can be imported.
- Lucide React icons can be imported.

**Git checks:**
- `.gitignore` is present.
- node_modules is ignored.
- `.env` is ignored.
- `.env.example` is not ignored.

## STRICT IMPLEMENTATION GUARDRAILS

This task is ONLY about initial project setup.

DO NOT:
- Implement subscription CRUD.
- Create the Subscription Mongoose model.
- Implement MongoDB aggregation.
- Implement renewal date calculations.
- Create the actual dashboard.
- Implement KPI cards.
- Implement subscription forms or modals.
- Implement authentication.
- Add Redux or complex state management.
- Use TypeScript.
- Add unnecessary dependencies.
- Introduce additional databases or collections.
- Change or delete the PRD.

Do not start implementing application features until the initial setup is complete.

## EXECUTION INSTRUCTIONS

Work in the following order:

1. Read and understand the complete PRD.
2. Inspect the existing workspace.
3. Prepare a detailed implementation plan.
4. Show me the planned file changes and dependencies.
5. Wait for my approval in Planned Mode.
6. Once approved, implement the complete initial project setup.
7. Run the verification checks.
8. Report the files created, dependencies installed, commands executed, and verification results.

At the end, provide a concise summary of the initialized project and mention any issues that could not be resolved.

Remember: Establish a clean, working foundation first. Do not start implementing business features.
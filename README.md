# TaskFlow — Full-Stack Capstone Project

A production-style task management application built for the Full-Stack Capstone: a Node.js/Express REST API backed by MongoDB, a React (Vite) + Tailwind CSS frontend, JWT authentication, automated unit/integration/E2E tests, Docker containerization, and a GitHub Actions CI/CD pipeline.

> Follows the handbook's suggested "Task/Project Management App" idea, with MongoDB/Mongoose as the database layer.

## Screenshots

| Login | Dashboard | Tasks |
|---|---|---|
| _add a screenshot: `docs/screenshots/login.png`_ | _add a screenshot: `docs/screenshots/dashboard.png`_ | _add a screenshot: `docs/screenshots/tasks.png`_ |

**Demo video:** _add your demo link here (Loom / YouTube unlisted / GIF), e.g. `https://your-demo-link`_

> To fill these in: run the app locally (see Quick start below), take screenshots of the Login, Dashboard, and Tasks pages, drop them in a `docs/screenshots/` folder, and replace the placeholders above with `![Login](docs/screenshots/login.png)` etc.

---

## Table of contents

1. [Architecture](#architecture)
2. [Tech stack](#tech-stack)
3. [Project structure](#project-structure)
4. [Quick start (Docker — recommended)](#quick-start-docker--recommended)
5. [Quick start (manual / local dev)](#quick-start-manual--local-dev)
6. [Environment variables](#environment-variables)
7. [Demo credentials](#demo-credentials)
8. [API reference](#api-reference)
9. [Testing](#testing)
10. [CI/CD](#cicd)
11. [Deployment (going live)](#deployment-going-live)
12. [Monitoring & observability](#monitoring--observability)
13. [Final submission checklist](#final-submission-checklist)
14. [Known limitations & future work](#known-limitations--future-work)

---

## Architecture

```
                    HTTPS/JSON                          TCP (Mongoose)
 ┌───────────────┐  ───────────────▶  ┌────────────────┐  ───────────────▶  ┌──────────────┐
 │   React SPA   │                    │  Node/Express   │                    │   MongoDB    │
 │ (Vite, nginx) │ ◀───────────────   │   REST API v1   │ ◀───────────────   │  (Mongoose)  │
 └───────────────┘                    └────────────────┘                    └──────────────┘
                                              │
                                              ▼
                                     ┌──────────────────┐
                                     │ GitHub Actions CI │
                                     │ lint → test →     │
                                     │ build → (deploy)  │
                                     └──────────────────┘
```

- **Frontend** is a single-page React app built with Vite, served by nginx in production (via Docker).
- **Backend** is a layered Express API (`routes → controllers → models`), stateless and JWT-authenticated.
- **Database** is MongoDB, accessed through Mongoose schemas/models.
- **CI/CD** runs lint + automated tests on every push/PR, and builds Docker images to validate the containerized build.

---

## Tech stack

| Layer          | Technology                                             |
|----------------|---------------------------------------------------------|
| Frontend       | React 18, Vite, React Router, Axios, Tailwind CSS        |
| Backend        | Node.js 20, Express, Mongoose                            |
| Database       | MongoDB                                                  |
| Auth           | JWT (access + refresh tokens), bcrypt password hashing   |
| Validation     | express-validator                                        |
| Logging        | Winston + Morgan (structured request/application logs)   |
| API docs       | Swagger (swagger-jsdoc + swagger-ui-express) at `/api-docs` |
| Testing        | Jest, Supertest, mongodb-memory-server (unit + integration); Playwright (E2E) |
| Containers     | Docker, multi-stage builds, Docker Compose                |
| CI/CD          | GitHub Actions (lint → test → E2E → build → push → deploy) |
| Monitoring     | Winston/Morgan structured logs; optional Sentry error tracking (backend + frontend) |

---

## Project structure

```
capstone-project/
├── backend/
│   ├── src/
│   │   ├── config/        # db connection, logger, swagger spec
│   │   ├── controllers/   # auth.controller.js, task.controller.js
│   │   ├── middlewares/   # auth, error handler, validation, logging, rate limit
│   │   ├── models/        # User.js, Task.js (Mongoose schemas)
│   │   ├── routes/        # auth.routes.js, task.routes.js, health.routes.js
│   │   ├── utils/         # ApiError, asyncHandler, jwt helpers
│   │   ├── app.js         # Express app (exported for tests)
│   │   └── server.js      # Entry point — connects DB, starts listening
│   ├── seed/seed.js        # Populates a demo user + demo tasks
│   ├── tests/
│   │   ├── unit/           # pure logic: jwt utils, ApiError, User model
│   │   └── integration/    # Supertest API tests: auth, tasks, health
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/            # axios client + auth/task API calls
│   │   ├── components/     # AppShell, TaskCard, TaskFormModal, etc.
│   │   ├── context/         # AuthContext (client-only auth state)
│   │   ├── hooks/           # useTasks (list/CRUD/pagination logic)
│   │   ├── pages/           # Login, Register, Dashboard, Tasks, 404
│   │   ├── routes/          # ProtectedRoute
│   │   └── monitoring.js    # optional Sentry init (no-op without a DSN)
│   ├── e2e/                 # Playwright end-to-end tests (auth + task flows)
│   ├── playwright.config.js
│   ├── nginx.conf
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
├── postman/
│   └── capstone-api.postman_collection.json
├── .github/workflows/ci.yml
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Quick start (Docker — recommended)

This is the single command evaluators/reviewers should be able to run from a fresh clone.

```bash
git clone <your-repo-url>
cd capstone-project

# 1. Configure environment variables
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# (edit backend/.env and set real JWT secrets before any real deployment)

# 2. Build and start everything: MongoDB + backend + frontend
docker compose up --build
```

Once containers are healthy:

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000/api/v1
- Swagger docs: http://localhost:4000/api-docs
- Health check: http://localhost:4000/health

The database starts empty. To populate it with a demo user and demo tasks, run the seed script inside the running backend container:

```bash
docker compose exec backend npm run seed
```

---

## Quick start (manual / local dev)

Requires Node.js 20+ and a running MongoDB instance (local or Atlas).

**Backend**

```bash
cd backend
cp .env.example .env       # then edit MONGO_URI / JWT secrets as needed
npm install
npm run seed                # optional: populate demo data
npm run dev                 # starts on http://localhost:4000
```

**Frontend** (in a separate terminal)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev                 # starts on http://localhost:5173
```

---

## Environment variables

### backend/.env

| Variable                 | Description                                            | Example                                      |
|---------------------------|----------------------------------------------------------|-----------------------------------------------|
| `NODE_ENV`                | Runtime environment                                      | `development` / `production` / `test`         |
| `PORT`                    | Port the API listens on                                  | `4000`                                        |
| `MONGO_URI`               | MongoDB connection string                                 | `mongodb://127.0.0.1:27017/capstone_db`       |
| `JWT_SECRET`              | Signing secret for access tokens                          | (long random string)                          |
| `JWT_EXPIRES_IN`          | Access token lifetime                                     | `15m`                                         |
| `JWT_REFRESH_SECRET`      | Signing secret for refresh tokens                         | (long random string, different from above)    |
| `JWT_REFRESH_EXPIRES_IN`  | Refresh token lifetime                                     | `7d`                                          |
| `CLIENT_ORIGIN`           | Allowed CORS origin (the frontend's URL)                   | `http://localhost:5173`                       |
| `RATE_LIMIT_WINDOW_MS`    | Auth rate-limit window                                     | `900000`                                      |
| `RATE_LIMIT_MAX`          | Max auth requests per window per IP                         | `100`                                         |
| `SENTRY_DSN`              | *(optional)* Enables backend error tracking when set         | (empty by default = disabled)                 |
| `SENTRY_TRACES_SAMPLE_RATE` | *(optional)* Sentry performance trace sample rate          | `0.1`                                          |

### frontend/.env

| Variable         | Description                                | Example                              |
|-------------------|----------------------------------------------|-----------------------------------------|
| `VITE_API_URL`    | Base URL of the backend API (with `/api/v1`)  | `http://localhost:4000/api/v1`         |
| `VITE_SENTRY_DSN` | *(optional)* Enables frontend error tracking when set | (empty by default = disabled)   |

Never commit real `.env` files — only the `.env.example` templates are tracked in git.

---

## Demo credentials

After running `npm run seed` (or `docker compose exec backend npm run seed`):

```
email:    demo@example.com
password: Password123!
```

Or just register a brand-new account from the Register page — no seed step required.

---

## API reference

Full interactive documentation is served at **`/api-docs`** (Swagger UI) once the backend is running. A ready-to-import Postman collection is also included at `postman/capstone-api.postman_collection.json`.

Base path: `/api/v1`

| Method | Endpoint             | Auth required | Description                              |
|--------|-----------------------|:---:|--------------------------------------------|
| POST   | `/auth/register`      | –   | Create a new user account                  |
| POST   | `/auth/login`         | –   | Log in, returns access + refresh tokens    |
| POST   | `/auth/refresh`       | –   | Exchange a refresh token for a new access token |
| GET    | `/auth/me`            | ✔   | Get the authenticated user's profile        |
| GET    | `/tasks`              | ✔   | List the current user's tasks (paginated, filterable by `status`, `priority`, `search`) |
| POST   | `/tasks`               | ✔   | Create a new task                           |
| GET    | `/tasks/:id`           | ✔   | Get a single task by id                     |
| PUT    | `/tasks/:id`           | ✔   | Update a task (partial update supported)    |
| DELETE | `/tasks/:id`           | ✔   | Delete a task                               |
| GET    | `/health` *(root, not versioned)* | – | Health check for container/orchestrator monitoring |

All authenticated requests require `Authorization: Bearer <accessToken>`.

Standard response shape:

```json
{ "success": true, "data": { }, "message": "..." }
{ "success": false, "message": "..." }
```

List endpoints additionally return:

```json
{
  "pagination": {
    "total": 42, "page": 1, "limit": 10, "totalPages": 5,
    "hasNextPage": true, "hasPrevPage": false
  }
}
```

---

## Testing

The backend test suite uses **Jest + Supertest**, running against an in-memory MongoDB instance (`mongodb-memory-server`) so no external database is required to run tests.

```bash
cd backend
npm test              # run all unit + integration tests
npm run test:coverage # run with coverage report (backend/coverage/index.html)
```

Test coverage includes:

- **Unit tests** — JWT helper functions, the `ApiError` class, and `User` model behavior (password hashing, `comparePassword`, duplicate-email rejection).
- **Integration tests** — full HTTP round-trips via Supertest for `/auth/*`, `/tasks/*`, and `/health`, covering success paths, validation failures, auth failures, pagination, filtering, and ownership isolation (a user can't see another user's tasks).

> Note: the first test run may need internet access once, to download the `mongodb-memory-server` MongoDB binary. GitHub Actions runners have this by default.

**End-to-end tests (Playwright)** drive a real Chromium browser against the real backend + frontend dev servers, covering the handbook's "Login → core happy path" requirement:

```bash
# One-time setup
cd frontend
npx playwright install --with-deps chromium

# Requires MongoDB reachable at MONGO_URI (defaults to mongodb://127.0.0.1:27017/capstone_e2e)
npm run test:e2e        # headless run
npm run test:e2e:ui     # interactive Playwright UI runner
```

E2E coverage includes: registration → dashboard redirect, invalid-login error handling, logout → protected-route redirect, and a full task lifecycle (create → edit → advance status via the stepper → delete), plus search filtering. Playwright automatically starts the backend and frontend dev servers for you (see `frontend/playwright.config.js`); no need to run them manually first.

---

## CI/CD

`.github/workflows/ci.yml` runs automatically on every push/PR to `main`:

1. **backend-ci** — installs dependencies, runs ESLint, runs the full Jest + Supertest suite with coverage.
2. **frontend-ci** — installs dependencies, runs ESLint, builds the production Vite bundle.
3. **e2e** — spins up a real MongoDB service container, then runs the Playwright suite against the real backend + frontend (gated on 1 & 2 passing).
4. **docker-build** — builds both the backend and frontend Docker images (validates the Dockerfiles build cleanly), gated on 1 & 2.
5. **deploy** — gated on `e2e` and `docker-build` passing, and only runs on a push to `main`. It **checks whether deployment secrets are configured**: if not, it logs a warning and skips cleanly (keeping `main` green); if they are, it logs into Docker Hub, pushes both images, and calls your host's deploy webhooks. This makes the deploy step fully real the moment you add the secrets below — no code changes needed.

To activate the `deploy` job, add these under **Repo → Settings → Secrets and variables → Actions**:

| Name | Type | Required for |
|---|---|---|
| `DOCKERHUB_USERNAME` | Variable | Tagging & pushing images |
| `DOCKERHUB_TOKEN` | Secret | Docker Hub login |
| `RENDER_DEPLOY_HOOK` | Secret *(optional)* | Triggering a backend redeploy on Render/Railway |
| `VERCEL_DEPLOY_HOOK` | Secret *(optional)* | Triggering a frontend redeploy on Vercel/Netlify |
| `VITE_API_URL` | Variable *(optional)* | Baking the live backend URL into the pushed frontend image |

---

## Deployment (going live)

The app is fully deploy-ready (Dockerized, health-checked, env-driven) but going live requires your own accounts on a hosting provider — that's a step only you can complete. Here's the exact path:

**1. Database — MongoDB Atlas (free tier)**
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Add a database user and allow network access from anywhere (`0.0.0.0/0`) for simplicity, or your host's IP range.
3. Copy the connection string — this is your production `MONGO_URI`.

**2. Backend — Render (or Railway/Fly.io)**
1. Create a new **Web Service** from your GitHub repo, root directory `backend`, using the existing `Dockerfile` (or "Docker" runtime).
2. Set environment variables: `MONGO_URI` (from Atlas), `JWT_SECRET`, `JWT_REFRESH_SECRET` (long random strings — e.g. `openssl rand -hex 32`), `CLIENT_ORIGIN` (your frontend's URL, added after step 3), `NODE_ENV=production`.
3. Health check path: `/health`. Once deployed, verify `https://<your-backend>/health` returns `{"status":"ok"}`.
4. Copy the service's **Deploy Hook URL** into the `RENDER_DEPLOY_HOOK` GitHub secret so CI can trigger redeploys automatically.

**3. Frontend — Vercel (or Netlify)**
1. Import the repo, set the root directory to `frontend`, framework preset "Vite".
2. Set environment variable `VITE_API_URL=https://<your-backend>/api/v1`.
3. Deploy. Then go back to the backend's `CLIENT_ORIGIN` env var and set it to this frontend URL, and redeploy the backend so CORS allows it.
4. Copy the project's **Deploy Hook URL** into the `VERCEL_DEPLOY_HOOK` GitHub secret.

**4. Seed production data (optional but recommended)**

Run once against production, so the app isn't empty on first load:

```bash
MONGO_URI="<your Atlas URI>" node backend/seed/seed.js
```

**5. Wire up CI/CD secrets**

Add the secrets listed in the [CI/CD](#cicd) table above. Push to `main` and the `deploy` job will build, push, and trigger both redeploy hooks automatically from then on.

---

## Monitoring & observability

- **Structured logs** — Winston (application logs) + Morgan (HTTP request logs), already active in every environment; most hosts (Render, Railway) surface these directly in their dashboard.
- **Health checks** — `GET /health` reports uptime and DB connectivity; both Dockerfiles declare container-level `HEALTHCHECK` instructions.
- **Error tracking (Sentry)** — wired into both backend (`backend/src/config/sentry.js`) and frontend (`frontend/src/monitoring.js`), but **off by default**. To enable: create a free project at [sentry.io](https://sentry.io), then set `SENTRY_DSN` on the backend host and `VITE_SENTRY_DSN` at frontend build time. No code changes needed — it activates automatically.
- **Uptime monitoring** — point a free [UptimeRobot](https://uptimerobot.com) monitor at `https://<your-backend>/health` (5-minute interval) once deployed; this requires a UptimeRobot account, which is a manual one-time setup step outside this repo.

---

## Final submission checklist

Run through this before submitting:

- [ ] `docker compose up --build` succeeds from a fresh clone with no manual fixes.
- [ ] `cd backend && npm test` passes locally.
- [ ] `cd frontend && npm run test:e2e` passes locally (with MongoDB reachable).
- [ ] `cd backend && npm run lint` and `cd frontend && npm run lint` are both clean.
- [ ] GitHub Actions shows a green check on the latest commit to `main`.
- [ ] Demo credentials or register flow verified against a fresh database.
- [ ] Screenshots/demo link added at the top of this README.
- [ ] (If deploying) Atlas + Render + Vercel set up per [Deployment](#deployment-going-live), and CI secrets configured so `deploy` actually pushes/redeploys.
- [ ] Repo is public (or the evaluator has access), with a clean commit history.
- [ ] Submitted at least 30–60 minutes before the deadline.

---

## Known limitations & future work

- No refresh-token revocation/blacklist — logout only clears client-side storage; a compromised refresh token remains valid until it expires. A production version would track/revoke refresh tokens server-side.
- No live cloud deployment yet — the app is fully deploy-ready (see [Deployment](#deployment-going-live)), but actually going live requires creating accounts on a hosting provider, which is a manual step outside this repo.
- Error tracking (Sentry) and uptime monitoring (UptimeRobot) are wired in and documented but **disabled until you supply your own DSN/account** — see [Monitoring & observability](#monitoring--observability).
- Task model is intentionally simple (single owner per task); a "teams/projects" layer (shared boards, assignees) is a natural next feature.

# Scalable Auth Dashboard App

This repository contains a full-stack assignment solution with:

- **Frontend**: React + Vite + TailwindCSS
- **Backend**: Node.js + Express + MongoDB + JWT
- **Auth**: Register/Login with bcrypt password hashing and JWT route protection
- **Dashboard**: Profile view, task CRUD, search/filter, and logout flow

## Project structure

- `frontend/` React app with protected routes and dashboard UX
- `backend/` Express API with modular controllers/routes/middleware
- `docs/postman_collection.json` API collection for quick testing

## Run locally

### 1) Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### 2) Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend default URL: `http://localhost:5173`
Backend default URL: `http://localhost:5000`


## Deploy on Vercel

This repo is configured for a **single Vercel project**:

- Frontend is built from `frontend/` as a static Vite app.
- Backend runs as a Vercel Serverless Function at `api/[...path].mjs` and serves the Express app for all `/api/*` routes.

### Vercel environment variables

Set these in your Vercel project settings:

- `MONGO_URI`
- `JWT_SECRET`
- `NODE_ENV=production`

Optional (only needed if you deploy frontend and backend separately):

- `VITE_API_BASE_URL`

### Deploy command

```bash
vercel --prod
```

After deployment, frontend is served from `/` and API endpoints are available under the same domain at `/api/*`.

## API summary

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/profile` (protected)
- `PUT /api/profile` (protected)
- `GET /api/tasks` (protected, supports `q` and `status` query)
- `POST /api/tasks` (protected)
- `PUT /api/tasks/:id` (protected)
- `DELETE /api/tasks/:id` (protected)

## Validation & security

- Password hashing via `bcryptjs`
- JWT token auth middleware for protected routes
- Request validation using `zod`
- Error middleware for not-found and server responses

## Scaling approach (production)

1. **Frontend scalability**
   - Add React Query (or SWR) for caching/retries and optimistic UI.
   - Deploy static frontend behind a CDN and use edge caching for assets.
   - Add route-based code splitting and component-level lazy loading.

2. **Backend scalability**
   - Horizontal scale API containers behind a load balancer.
   - Move session/token revocation metadata to Redis if required.
   - Add API rate limiting, structured logging, and observability tooling.
   - Introduce background workers (BullMQ/SQS) for async jobs.

3. **Data & security hardening**
   - Create DB indexes for frequent filters (`user`, `status`, `title`).
   - Add refresh token rotation, secret management (vault), and WAF.
   - Add CI/CD with automated tests + security scanning.

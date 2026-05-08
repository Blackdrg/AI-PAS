# Deployment guide

This repository includes three main deployable components:

- `backend` — Express API server (Node.js)
- `frontend-web` — Next.js public site
- `admin-frontend` — Next.js admin UI

Quick steps (manual deploy):

1. Prepare environment variables
   - Copy `backend/.env.example` to `backend/.env` and fill values (MongoDB, JWT, SMTP, OpenAI, Twilio).

2. Backend (production)
   - Install dependencies: `cd backend && npm ci`
   - Build (not required for backend), start: `npm start`
   - The repo includes `backend/Procfile` (`web: node server.js`) for Heroku-like platforms.

3. Frontend (Next.js sites)
   - `frontend-web`: `cd frontend-web && npm ci && npm run build && npm start` (defaults to next start)
   - `admin-frontend`: `cd admin-frontend && npm ci && npm run build && npm start`
   - Ensure `NODE_ENV=production` and `PORT` are set when starting.

4. Optional: Docker
   - You can add Dockerfiles for each service for containerized deployment. The repo does not include Dockerfiles by default.

5. Verification
   - Confirm backend connects to Mongo with `MONGO_URI`.
   - Confirm email sending and Twilio (if used) are configured.

Troubleshooting
 - If Next fails to start, check Node version compatibility with the Next versions used.
 - Use logs (`stdout`/`stderr`) to inspect failures; in production platforms, link logs from the process manager.

If you want, I can:
 - Add `backend/Dockerfile` and `frontend-web/Dockerfile`.
 - Create CI workflow to build and push images.
 - Create `.env.example` files for frontends.
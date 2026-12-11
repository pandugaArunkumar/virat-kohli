# VIRATVERSE

A publicly browsable Virat Kohli fan archive featuring career statistics, milestones, iconic innings, RCB history, quizzes, and an optional fan profile. Sign-in is only needed to sync progress across devices; guests can explore and save progress on their device.

## Run locally

Use `start-viratverse.bat` on Windows to start the local MongoDB, backend, and frontend services. The backend requires its own environment configuration in `backend/.env`; do not commit environment files or credentials.

The frontend runs at `http://localhost:3000` and the FastAPI backend at `http://127.0.0.1:8000`.

## Deploy on Vercel

The frontend and FastAPI backend are separate Vercel projects from this repository. MongoDB must be provisioned through a Vercel Marketplace integration; Vercel does not host MongoDB itself.

1. Import this repository as a Vercel project named `viratverse`. Set **Root Directory** to `frontend` and deploy with the detected Create React App settings. Assign it the domain `viratverse.vercel.app` if available.
2. In Vercel Marketplace, provision MongoDB and connect it to the backend Vercel project. Copy its connection string.
3. Import the same repository again as a Vercel project named `viratverse-api`. Set **Root Directory** to `backend` and use the FastAPI framework preset. Add these environment variables:
   - `MONGO_URL`: the MongoDB connection string
   - `DB_NAME`: `viratverse`
   - `CORS_ORIGINS`: the frontend's exact HTTPS origin (for example, `https://viratverse.vercel.app`, with no trailing slash)
   - `ADMIN_PASSWORD`: a strong, private admin password
   - `WEBHOOK_CRON_SECRET`: a long, random secret
   - `CRICKETDATA_API_KEY`: optional; only needed for automatic cricket data sync
4. If Vercel assigns different project domains, update the API rewrite destination in `frontend/vercel.json` and the `CORS_ORIGINS` value in the backend project's settings, then redeploy both projects.

The frontend proxy keeps API calls and the session cookie on the frontend origin. `REACT_APP_BACKEND_URL` can be left unset for this deployment. Do not put database credentials or secrets in frontend environment variables.

## Main technologies

- React frontend (`frontend/`)
- FastAPI backend (`backend/`)
- MongoDB for archive content and member data (via a Vercel Marketplace integration in production)

Local environment files, databases, logs, build outputs, and dependencies are excluded from Git.

## Direct Website link : https://viratverse-delta.vercel.app/

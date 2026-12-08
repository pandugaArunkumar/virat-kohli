# VIRATVERSE

A Virat Kohli fan archive featuring career statistics, milestones, iconic innings, RCB history, quizzes, and a member profile.

## Run locally

Use `start-viratverse.bat` on Windows to start the local MongoDB, backend, and frontend services. The backend requires its own environment configuration in `backend/.env`; do not commit environment files or credentials.

The frontend runs at `http://localhost:3000` and the FastAPI backend at `http://127.0.0.1:8000`.

## Main technologies

- React frontend (`frontend/`)
- FastAPI backend (`backend/`)
- MongoDB for archive content and member data

Local environment files, databases, logs, build outputs, and dependencies are excluded from Git.
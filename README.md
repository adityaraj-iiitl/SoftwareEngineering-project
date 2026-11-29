# Karunam Foundation — Youth Emotional Support Platform

## Problem statement

Students and young people in high-pressure academic environments often experience anxiety and emotional distress, but stigma, privacy concerns, and unclear service paths prevent them from seeking timely support.

The application provides one practical journey:

1. Understand available youth support options.
2. Ask the domain-specific Karunam AI guide questions.
3. Request confidential counseling or use the 24/7 helpline.
4. Complete a persistent volunteer or community request when appropriate.
5. Let authorized staff manage requests through the admin portal.

This is a full-stack React and Flask application. Donations support the mission but are not the primary problem statement.

## Architecture

- Frontend: React 19, Vite, Tailwind CSS, and Lucide icons
- Backend: Flask, Flask-SQLAlchemy, and Flask-CORS
- Database: SQLite locally; configurable SQLAlchemy database URL in production
- AI: Google Gemini via the `generateContent` API, with relevant RAG knowledge retrieval and approved tools
- Authentication: JWT for the admin portal
- Payments: Razorpay-compatible order and signature flow with sandbox fallback

## Local setup

### Frontend

```powershell
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

### Backend

```powershell
cd backend
Copy-Item .env.example .env
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python run.py
```

The API runs at `http://127.0.0.1:5000`.

Set `GEMINI_API_KEY` in `backend/.env`; never commit that file or expose it in frontend code. Use [backend/.env.example](backend/.env.example) as the environment template. Configure the primary and optional fallback model with `GEMINI_MODEL` and `GEMINI_FALLBACK_MODELS` (the current fallback is `gemini-3.5-flash-lite`).

Set `ADMIN_PASSWORD` before the first startup. The seeded admin username is `admin`, unless `ADMIN_EMAIL` is used to sign in.

## MentorMatch module

The mentor recommendation route is available at `/#/mentors`. It includes demo mentor profiles, student profile editing, hybrid ranking, saved feedback, and Gemini-ready RAG endpoints.

Set `GEMINI_API_KEY` in `backend/.env` to enable Gemini profiling, explanations, and embedding generation. Without it, the API remains usable and returns a clear missing-key error for Gemini chat/extraction calls, while ranking uses a deterministic local fallback for testability.

ChromaDB is optional. Install it separately on a supported Python version with `pip install chromadb`; otherwise retrieval falls back to ranked database candidates and the application logs the vector-store limitation.

## Render deployment

[`render.yaml`](./render.yaml) defines the Flask API service only; it does not replace or create a frontend site. Supply `GEMINI_API_KEY`, a persistent `DATABASE_URL`, and a strong `ADMIN_PASSWORD` when creating the service. The production frontend defaults to `https://karunam-foundation-api.onrender.com/api`; set `VITE_API_BASE_URL` only if the API service uses a different domain. The API's `CORS_ORIGINS` must match the frontend's exact public origin.

The current published site returns 404 for `/api/health`; the API service and frontend environment change must be deployed in Render before the hosted chatbot can use Gemini. SQLite on a Render web instance is ephemeral, so configure a persistent database URL for production.

## Tests

```powershell
npm run test:backend
npm run build
npm run lint
```

The backend tests cover public forms, counseling, receipts, admin authentication, RAG retrieval, community profiles, and AI guidance.

## Documentation

- [Software requirements specification](docs/SRS.md)
- [Five-slide presentation guide](docs/FIVE_SLIDE_PRESENTATION.md)
- [Backend documentation](backend/README.md)

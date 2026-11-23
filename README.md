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
- AI: OpenRouter `openrouter/free` via the Chat Completions API, with RAG knowledge retrieval and approved tools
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

Set `OPENROUTER_API_KEY` in `backend/.env`; never commit that file. Use [backend/.env.example](backend/.env.example) as the environment template. Requests use OpenRouter's free-model router without a paid-model fallback.

Set `ADMIN_PASSWORD` before the first startup. The seeded admin username is `admin`, unless `ADMIN_EMAIL` is used to sign in.

## MentorMatch module

The mentor recommendation route is available at `/#/mentors`. It includes demo mentor profiles, student profile editing, hybrid ranking, saved feedback, and Gemini-ready RAG endpoints.

Set `GEMINI_API_KEY` in `backend/.env` to enable Gemini profiling, explanations, and embedding generation. Without it, the API remains usable and returns a clear missing-key error for Gemini chat/extraction calls, while ranking uses a deterministic local fallback for testability.

ChromaDB is optional. Install it separately on a supported Python version with `pip install chromadb`; otherwise retrieval falls back to ranked database candidates and the application logs the vector-store limitation.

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

# Six-Slide Presentation

## Slide 1 — Problem

**Title:** Timely youth emotional support is hard to access

- Students face academic pressure and emotional distress.
- Stigma, privacy concerns, and unclear service paths create delays.
- The application gives visitors one clear route: understand, ask, and request support.

## Slide 2 — Existing assessment and solution scope

- Existing React/Flask application had counseling, AI, community, donation, and admin workflows.
- Strengths: persistent SQLite data, Gemini integration, RAG, receipts, and admin features.
- Weaknesses: generic product framing, hardcoded environment examples, broad CORS, and weakly connected journeys.
- Scope: prioritize confidential youth support while retaining supporting community functions.

## Slide 3 — System architecture

- React frontend
- Flask API and modular route blueprints
- SQLAlchemy persistent models
- Gemini conversational responses, RAG grounding, and crisis guidance
- JWT-protected admin portal

## Slide 4 — Core implementation

- Problem-focused landing page
- AI Youth Support Guide with crisis handling and clarification
- Counseling booking and urgent case routing
- Volunteer and community workflows
- Secure environment configuration and validated API responses

## Slide 5 — Engineering quality and future work

- Automated backend tests
- Responsive UI and meaningful form states
- SRS and setup documentation
- Future work: real counselor scheduling, verified clinical integrations, formal audits, and production database deployment

## Slide 6 — Team Contribution & Work Distribution

**Team effort distribution**

| Team member | Contribution | Share |
|---|---|---:|
| **Aditya Raj — Team Lead** | ████████████████████ | **50%** |
| **Avneesh — Team Member** | ████████████ | **30%** |
| **Srijan — Team Member** | ████████ | **20%** |

**Aditya Raj — Team Lead (50%)**

- Led project research, problem identification, architecture, and planning.
- Developed the backend and database integration; implemented the AI chatbot and RAG.
- Managed system integration, deployment, team coordination, and project management.
- Prepared the complete project documentation, SRS, PPT, and final presentation.

**Avneesh — Team Member (30%)**

- Took the **major share of frontend development**, including UI/UX and responsive website implementation.
- Developed the chatbot interface and supported frontend-backend integration.

**Srijan — Team Member (20%)**

- Shared frontend development with Avneesh, focusing on selected UI components.
- Tested frontend functionality and handled minor UI improvements and bug fixes.

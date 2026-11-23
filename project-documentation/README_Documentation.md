# Karunam Updated Documentation

This directory contains revised academic deliverables based on the current implementation.

## Generated files

- `Karunam_Updated_SE_Presentation.pptx` — editable six-slide presentation following the approved presentation guide.
- `Karunam_Updated_SRS.docx` — updated Software Requirements Specification.
- `generate_documents.py` — temporary generation script used to create the deliverables.
- `regenerate_srs_from_markdown.py` — converts the original detailed SRS Markdown into formatted Word styles.
- `validate_srs_docx.py` — verifies headings, fonts, inline formatting, margins, and Markdown residue.
- `diagrams/` — supporting architecture, data-flow, use-case, and entity-relationship diagrams.

## Current implementation basis

- React 19 and Vite frontend.
- Flask, Flask-SQLAlchemy, and SQLite backend.
- OpenRouter `openrouter/free` for the primary Karunam AI assistant.
- Curated in-memory RAG retrieval for the main assistant.
- JWT-protected administration and public form workflows.
- Optional Razorpay and SMTP integrations.
- Gemini-ready MentorMatch endpoints requiring `GEMINI_API_KEY`.
- Optional ChromaDB vector synchronization.

## Verification

- Latest backend suite: 24 tests passed.
- Frontend production build: passed.
- Frontend lint: completed with existing warnings and no failures.
- Live mentor API smoke check: 5 active demo mentors returned.

These documents preserve the approved six-slide structure and clearly distinguish implemented capabilities from pending integrations.

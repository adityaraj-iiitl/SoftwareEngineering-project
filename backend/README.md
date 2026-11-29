# Karunam Welfare Foundation - Flask Backend & Karunam AI API

A production-ready Flask RESTful backend service and **Karunam AI – Intelligent Community Engagement Manager** for **Karunam Welfare Foundation** (करुणाम् वेलफेयर फाउंडेशन), an 80G & 12A registered non-profit organization founded by alumni of **IIT BHU** and **MNNIT Allahabad**.

---

## 🌟 Key Capabilities & Architecture

### 1. Karunam AI – Intelligent Community Engagement Manager
- **Multi-Turn Grounded Chat**: Powered by Google Gemini through the `generateContent` API, with recent conversation history and relevant RAG context.
- **Retrieval-Augmented Generation (RAG)**: Answers questions using verified Karunam information (founders, 4 Quotients, 80G tax rules, Annakshetra, helpline).
- **Approved Function Calling Tools**:
  - `get_foundation_info(topic)`
  - `search_initiatives(quotient, keyword)`
  - `get_active_campaigns()`
  - `calculate_80g_tax_benefit(donation_amount, tax_bracket_percentage)`
  - `submit_community_enquiry(name, email, phone, category, message, urgency)`
  - `get_volunteer_opportunities(interest_area, city)`
  - `get_personalized_recommendations(interests, city)`
  - `lookup_member_profile(email)`
  - `update_member_preferences(email, newsletter_opt_in, event_alerts_opt_in, interests)`
  - `navigate_website(target_page, sub_tab, reason)`
- **24/7 Crisis Triage**: Automatically recognizes emotional distress or suicidal ideation and prioritizes Karunam's 24/7 Youth Support Helpline (`+91 76077 70942`).

### 2. Community Relationship Management (CRM)
- **Returning Member Recognition**: Automatically recognizes authenticated supporters by email/token.
- **Longitudinal Participation History**: Tracks donations, volunteer applications, counseling sessions, and enquiries.
- **Preference Controls**: Full user control over newsletter, event alerts, and one-click unsubscribe.

### 3. Admin Intelligence & Engagement Analytics
- **Live KPI Dashboard**: Overview of 80G donations raised, volunteers, counseling cases, and subscribers.
- **AI Enquiry Management**: Categorization (`Donation & 80G`, `Mental Health Support`, `Volunteering`, `CSR & Institutional`, `General`) with AI suggested responses and admin assignment.
- **AI Community Intelligence**: Category distribution analytics, urgency gauges, and frequently asked topic trends.
- **Member Directory**: Review member interests, communication preferences, and involvement history.

### 4. 80G Tax Exemption & Automated Receipt System
- Automated 50% tax deduction acknowledgment receipts (`KWF-80G-YYYY-XXXXX`).
- Printable official HTML tax exemption certificates.
- Public online verification at `/api/donations/verify/<receipt_no>`.

---

## 🔐 Environment Variables & Security

Backend configuration is loaded from `.env`. **Never commit `.env` to GitHub.**

Refer to `.env.example`:

```env
# Google Gemini AI Configuration (backend only)
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
GEMINI_FALLBACK_MODELS=gemini-2.5-flash-lite

# Application Secrets & JWT
SECRET_KEY=your_flask_secret_key_here
JWT_SECRET_KEY=your_jwt_signing_key_here
JWT_EXPIRATION_HOURS=24

# Database
DATABASE_URL=sqlite:///karunam.db

# Superadmin Initial Credentials
ADMIN_EMAIL=admin@karunamfoundation.org
ADMIN_PASSWORD=replace_with_a_strong_admin_password
ADMIN_NAME=Karunam Administrator
```

Set `GEMINI_API_KEY` in `backend/.env`; never commit that file or expose the key in frontend code. `GEMINI_MODEL` selects the primary model and comma-separated `GEMINI_FALLBACK_MODELS` are tried only when a model is unavailable. Provider failures return an API error; the chat endpoint does not substitute canned answers.

---

## 🚀 Running the Application

### 1. Start the Flask Backend Server
```bash
# In project root:
npm run server
# Or directly via venv:
backend\venv\Scripts\python backend\run.py
```
Backend listens on: `http://127.0.0.1:5000`

### 2. Start the Frontend Dev Server
```bash
npm run dev
```
Frontend runs on: `http://localhost:5173` with proxy `/api` pointing to port 5000.

### 3. Run Backend Test Suite
```bash
npm run test:backend
# Or directly:
backend\venv\Scripts\python -m unittest discover -s backend/tests -p "test_*.py"
```

### 4. Production Build & Lint
```bash
npm run build
npm run lint
```

# Software Requirements Specification

## Karunam Welfare Foundation — Youth Emotional Support Platform

**Document version:** 1.0  
**Status:** Academic submission draft — based on implemented source code  
**System version:** Prototype 1.0  
**Prepared:** 22 November 2026

---

# Document Control

| Item | Description |
|---|---|
| Project name | Karunam Welfare Foundation — Youth Emotional Support Platform |
| Document | Software Requirements Specification |
| Intended use | Software Engineering academic evaluation and implementation traceability |
| Primary problem scope | Youth emotional-support access, counseling intake, and staff-side enquiry management |
| Implementation status | Prototype |
| Source technologies | React, Vite, Tailwind CSS, Flask, SQLAlchemy, SQLite, Google Gemini |

# Table of Contents

1. [Introduction](#1-introduction)  
2. [Overall Description](#2-overall-description)  
3. [Functional Requirements](#3-functional-requirements)  
4. [Non-Functional Requirements](#4-non-functional-requirements)  
5. [External Interface Requirements](#5-external-interface-requirements)  
6. [System Architecture](#6-system-architecture)  
7. [Use Case Specifications](#7-use-case-specifications)  
8. [Data Requirements](#8-data-requirements)  
9. [System Constraints and Limitations](#9-system-constraints-and-limitations)  
10. [Future Enhancements](#10-future-enhancements)  
11. [Traceability and Verification](#11-traceability-and-verification)  
12. [Implementation Discrepancy Report](#12-implementation-discrepancy-report)

---

# 1. Introduction

## 1.1 Purpose

This Software Requirements Specification (SRS) defines the functional behavior, external interfaces, data requirements, quality attributes, architecture, limitations, and acceptance conditions of the Karunam Welfare Foundation web application.

The primary documented goal is to provide a structured interface for:

- finding information about youth emotional support;
- requesting confidential counseling;
- reaching a phone or WhatsApp helpline;
- asking the domain-specific Karunam AI assistant for guidance;
- submitting supporting volunteer, contact, and community requests;
- enabling an authorized administrator to review and update requests.

This document records implemented behavior, not the intended behavior of a future clinical system. Statements of clinical confidentiality, clinical counseling, emergency response, or crisis prevention are not asserted as implemented capabilities unless separately documented.

## 1.2 Scope

The system is a full-stack web application consisting of:

1. a React single-page interface;
2. Flask REST API blueprints;
3. SQLAlchemy database models;
4. local SQLite storage or another SQLAlchemy-compatible database;
5. a Gemini-backed assistant with curated RAG knowledge;
6. community-member and administrative workflows;
7. supporting donation and 80G receipt workflows.

The application addresses the access barrier between a young person's emotional concern and a counseling or support request. It is not a diagnostic tool, emergency dispatch system, telemedicine platform, licensed therapy service, or replacement for professional counselors.

## 1.3 Intended Audience

This document is intended for:

- software engineering evaluators;
- faculty supervisors;
- developers maintaining or extending the system;
- project testers;
- foundation operational staff;
- students reviewing system requirements and implementation traceability.

## 1.4 Definitions and Abbreviations

| Term | Definition |
|---|---|
| 80G | Indian Income Tax Act section under which eligible donations may receive a tax deduction |
| API | Application Programming Interface |
| CORS | Cross-Origin Resource Sharing |
| CRUD | Create, Read, Update, and Delete |
| JWT | JSON Web Token |
| RAG | Retrieval-Augmented Generation |
| SQLAlchemy | Python SQL toolkit and Object-Relational Mapper used by the backend |
| UI | User Interface |
| Urgent counseling request | A booking where the visitor selects the urgent-help option |
| AI crisis routing | Deterministic keyword recognition that shows helpline and counseling options |

## 1.5 References

- Project README: `README.md`
- Backend README: `backend/README.md`
- Existing five-slide guide: `docs/FIVE_SLIDE_PRESENTATION.md`
- Flask application factory: `backend/app/__init__.py`
- Database models: `backend/app/models/models.py`
- Gemini provider: `backend/app/ai/llm_provider.py`
- AI orchestration: `backend/app/ai/agent.py`
- Frontend application shell: `src/App.jsx`

---

# 2. Overall Description

## 2.1 Product Perspective

The system is a standalone React and Flask application. React communicates with Flask using JSON over `/api` endpoints. Flask persists application records using SQLAlchemy. Gemini is accessed only by the backend.

```mermaid
flowchart LR
  Visitor[Visitor] --> UI[React SPA]
  Admin[Administrator] --> UI
  UI --> API[Flask REST API]
  API --> DB[(SQLite / SQLAlchemy Database)]
  API --> Gemini[Gemini API]
  Gemini --> API
  API --> RAG[Curated RAG Knowledge Base]
  API --> Email[Optional Email Service]
  API --> Razorpay[Optional Razorpay Service]
```

## 2.2 Product Functions

The system shall provide:

1. hash-based navigation between public pages;
2. counseling booking and urgent-help marking;
3. phone and WhatsApp helpline links;
4. box-breathing guidance;
5. domain-specific AI chat;
6. AI chat session and message persistence;
7. community member registration and profile update;
8. volunteer and contact submissions;
9. newsletter subscription and unsubscribe;
10. campaign and impact-data retrieval;
11. donation receipt and payment-verification workflows;
12. JWT-protected administrative views;
13. AI and community enquiry management;
14. health-check reporting.

## 2.3 User Classes and Characteristics

| User class | Characteristics | Main use |
|---|---|---|
| Youth visitor | May be distressed, uncertain, or seeking information | Counseling, AI guidance, helpline access |
| Community member | Has a stored email, optional phone and interests | Profile and event interaction |
| Volunteer applicant | May be a student or professional | Submit volunteer interest |
| Donor | Requires receipt and donation information | Submit receipt, verify certificate |
| Administrator | Authorized staff member | Review records, update status, assign text |
| Foundation coordinator | Role represented in model and enquiry assignment | Operational follow-up |
| Counselor | Role represented in model and enquiry assignment | Intended counseling follow-up |

## 2.4 Operating Environment

- Frontend: modern browser with JavaScript
- Frontend development: Vite and Node.js package scripts
- Backend: Python and Flask
- Default database: SQLite
- Default frontend URL: `http://localhost:5173`
- Default backend URL: `http://127.0.0.1:5000`
- External AI: Google Gemini API
- Optional external payment: Razorpay
- Optional external email: configured SMTP server

## 2.5 Design Constraints

- Gemini and provider credentials shall remain outside the frontend.
- The default configuration shall use environment variables.
- SQLite is the default local database.
- Frontend navigation shall use application hash routes.
- Backend APIs shall use JSON request and response payloads.
- The AI provider shall be replaceable through a provider abstraction.
- Sensitive counseling or support records shall not be sent to the browser without an explicit implemented authorization decision.

## 2.6 Assumptions and Dependencies

- The user has internet access for Gemini and external links.
- The optional Gemini key is not required for deterministic grounded fallback.
- The foundation provides the human staff and counselor availability described in operational workflows.
- Email delivery depends on valid SMTP configuration.
- Razorpay operations depend on valid credentials and external verification.
- The application does not independently verify foundation registration or counselor qualifications.
- The application will be run with a configured `SECRET_KEY`, `JWT_SECRET_KEY`, and `ADMIN_PASSWORD` for non-demo use.

---

# 3. Functional Requirements

## 3.1 Navigation and Public Content

**FR-01 — Hash-route navigation**

The system shall accept public routes `home`, `about`, `activities`, `get-involved`, `contact`, and `admin`, store the active route in the page hash, update the document title, and scroll to the top after route changes.

- **Input:** Browser hash value.
- **Processing:** Parse the first and optional second hash segments.
- **Output:** Render the corresponding public or administrative page.
- **Precondition:** JavaScript application is loaded.
- **Postcondition:** Active page and browser hash remain consistent.
- **Testability:** Navigate directly to each supported hash route.

**FR-02 — Problem-oriented landing content**

The system shall display a landing page containing youth emotional-support messaging and visible actions for counseling, information, and support.

- **Input:** Visitor opens `#/home`.
- **Processing:** Render hero, support, activity, campaign, FAQ, and other foundation components.
- **Output:** The visitor can open counseling or navigate to support pages.
- **Status:** Implemented.

## 3.2 Counseling Requests

**FR-03 — Open counseling support**

The system shall provide a counseling dialog accessible from public navigation and AI actions.

- **Input:** User activation of counseling control.
- **Processing:** Open or close the modal.
- **Output:** The user can book support, view helplines, or start box breathing.
- **Status:** Implemented.

**FR-04 — Submit counseling request**

The system shall submit a counseling request to `POST /api/counseling/book`.

Required or validated fields:

| Field | Validation |
|---|---|
| name | Required, maximum 100 characters |
| phone | Required and validated |
| email | Optional but valid if supplied |
| ageGroup | Optional, maximum 50 characters |
| sessionType | Optional, maximum 80 characters |
| preferredTime | Optional, maximum 80 characters |
| city | Optional, maximum 80 characters |
| concern | Optional, maximum 3000 characters |
| urgentHelpNeeded | Boolean |

- **Processing:** Sanitization, email and phone validation, booking reference generation.
- **Output:** HTTP 201 with `bookingRef`, `isUrgent`, and a response message.
- **Postcondition:** A `CounselingBooking` record is persisted.
- **Status:** Implemented.

**FR-05 — Urgent counseling flag**

When `urgentHelpNeeded` is true, the system shall set the booking status to `urgent` and mark `urgent_help_needed` as true.

- **Output:** The booking appears in urgent filters and dashboard statistics.
- **Limitation:** The flag is a data priority; it does not verify clinical severity or guarantee staff response.

**FR-06 — Counseling notification**

The system shall attempt to send counseling notification email(s) after persistent booking creation.

- **Input:** Saved counseling booking.
- **Processing:** Call the email service.
- **Output:** SMTP delivery when enabled, or simulated console/log behavior when disabled.
- **Limitation:** The backend does not guarantee external email delivery.

**FR-07 — Helpline access**

The counseling dialog shall provide:

- a tel link for the configured foundation number;
- a WhatsApp link;
- national emergency and mental-health helpline numbers displayed by the interface.

The system shall not classify these links as verified clinical diagnosis or dispatch.

**FR-08 — Box breathing guidance**

The system shall provide an interactive timed box-breathing exercise with inhale, hold, exhale, and rest phases.

- **Input:** Start, pause, or close control.
- **Output:** Visual phase and countdown.
- **Limitation:** This is a self-help UI, not a clinical intervention.

## 3.3 AI Chat

**FR-09 — Send AI message**

The system shall submit `message`, optional `sessionToken`, optional `memberEmail`, and optional client context to `POST /api/ai/chat`.

- **Input:** Non-empty message, maximum 2000 characters.
- **Output:** HTTP 200 containing success, content, session token, tool calls, citations, actions, member, and provider.
- **Errors:** HTTP 400 for missing or oversized messages; HTTP 500 for uncaught backend processing exceptions.

**FR-10 — Persistent chat context**

The system shall create or reuse an `AIChatSession` identified by `sessionToken`, persist each user and assistant message, and provide prior chat messages to the provider.

- **Precondition:** Database is available.
- **Postcondition:** User and assistant messages are linked to the session.

**FR-11 — RAG response grounding**

The system shall retrieve relevant curated knowledge chunks and include them in the prompt and citation response.

- **Status:** Implemented as title/keyword/BM25-style retrieval over a curated Python knowledge list.
- **Limitation:** It is not implemented as vector-semantic retrieval.

**FR-12 — Crisis routing**

The system shall detect configured crisis keywords and return a grounding response that shows the 24/7 foundation helpline and opens the counseling action.

- **Input:** User message containing recognized crisis terms.
- **Processing:** Keyword-based deterministic response.
- **Output:** Supportive text, helpline, and `open_counseling` action.
- **Limitation:** Keyword detection does not provide clinical severity classification and may produce false positives or false negatives.

**FR-13 — Approved tool execution**

The system shall execute only declared approved tools and shall not expose arbitrary database operations.

Implemented tool categories:

- foundation information;
- initiative search;
- active campaigns;
- 80G calculation;
- community enquiry creation;
- volunteer opportunities;
- personalized recommendations;
- member lookup;
- member preference update;
- website navigation.

**FR-14 — Gemini fallback**

The system shall attempt configured Gemini model candidates when a valid API key is configured.

- **Fallback:** Use deterministic grounded responses if the key is absent, the API fails, the model returns no result, or a network request fails.
- **Output:** A response remains available when local grounding matches the request.

**FR-15 — AI suggestion prompts**

The system shall provide initial prompt suggestions through `GET /api/ai/suggestions`.

- **Status:** Implemented.

**FR-16 — AI RAG search**

The system shall accept `q` and optional `k` parameters at `GET /api/ai/rag-search` and return matching curated chunks.

**FR-17 — AI enquiry creation**

The system shall permit a validated enquiry containing name, email, category, message, optional phone and urgency to be stored through `POST /api/ai/enquire`.

- **Output:** Enquiry reference, category, urgency, and assigned role.
- **Postcondition:** An `AIEnquiry` record is persisted.

**FR-18 — Unrelated-topic boundary**

The system shall avoid presenting itself as a general-purpose assistant and shall direct clearly unrelated topics back to supported foundation domains.

- **Status:** Implemented through prompt instructions and deterministic fallback markers.

## 3.4 Community Member Workflows

**FR-19 — Member registration or login**

`POST /community/auth` shall accept email and optional profile fields.

- If the email is new, create a `CommunityMember`.
- If the email exists, recognize the member.
- Persist an opaque member token.
- Update last-active time and participation history.

- **Status:** Implemented.
- **Security limitation:** Routes also permit email-based profile lookup and update, and are not backed by a complete password or robust session authentication system.

**FR-20 — Member profile retrieval**

The system shall retrieve a profile by authorization member token or email.

- **Endpoint:** `GET /api/community/profile`.
- **Output:** Member fields, interests, preferences, and participation history.

**FR-21 — Member profile update**

The system shall update provided name, phone, city, organization, interests, skills, preferred causes, and communication preferences.

- **Endpoint:** `PUT /api/community/profile`.

**FR-22 — Member unsubscribe**

The system shall deactivate newsletter/event preferences and deactivate matching newsletter subscriber records.

- **Endpoint:** `POST /api/community/unsubscribe`.

**FR-23 — Community event listing and registration**

The system shall list stored events and permit a name and email to register for an event.

- **Endpoints:** `GET /api/community/events`, `POST /api/community/events/<slug>/register`.
- **Postcondition:** Registered count and optional member history are updated.

## 3.5 Contact, Volunteer, and Newsletter

**FR-24 — Contact submission**

`POST /api/contact` shall require valid name and email and require a message.

- **Postcondition:** A `ContactMessage` record and tracking ID are created.

**FR-25 — Volunteer submission**

`POST /api/volunteer` shall require name, valid email and phone, and interest.

- **Postcondition:** A `VolunteerApplication` with reference `VOL-YYMMDD-XXXX` is persisted.

**FR-26 — Newsletter subscription**

`POST /api/newsletter/subscribe` shall validate an email and create or reactivate a subscriber.

**FR-27 — Newsletter unsubscribe**

`POST /api/newsletter/unsubscribe` shall deactivate the matching active subscriber when found.

## 3.6 Donations and Receipts

**FR-28 — Retrieve campaigns and impact**

The public API shall retrieve active campaigns, impact metrics, FAQs, quotients, testimonials, locations, and foundation information.

- **Endpoints:** Implemented under `/api/campaigns`, `/api/impact-metrics`, `/api/faqs`, `/api/quotients`, `/api/testimonials`, `/api/locations`, and `/api/foundation-info`.

**FR-29 — Donation receipt generation**

`POST /api/donations/receipt` shall require a donor name, valid email, PAN, valid amount, and transaction reference.

- **Processing:** Generate an 80G-style receipt number and calculate the displayed eligible amount as 50 percent of the donation.
- **Postcondition:** A `DonationReceipt` record and campaign or meal impact update may be created.

**FR-30 — Donation receipt display and verification**

The system shall:

- display printable HTML for a valid receipt number;
- verify a receipt number through a public endpoint;
- return donor name, amount, exemption amount, cause, status, and date.

- **Limitation:** The API response includes a registration identifier; it does not independently verify real tax-office status.

**FR-31 — Razorpay order and payment verification**

The system shall create a Razorpay order when credentials are configured and shall otherwise provide sandbox behavior.

- **Endpoint:** `POST /api/donations/create-order`.
- **Verification:** `POST /api/donations/verify-payment` shall verify signature or sandbox conditions.

## 3.7 Administration

**FR-32 — Administrator login**

`POST /api/admin/login` shall validate username or email and password and return a JWT with an expiration.

- **Status:** Implemented.

**FR-33 — Protected administration**

The system shall reject protected administrative requests without a valid Bearer JWT or a disabled/deleted admin account.

- **Status:** Implemented.

**FR-34 — Dashboard and analytics**

Protected endpoints shall return contact, volunteer, counseling, donation, subscriber, member, AI enquiry, and analytics statistics.

- **Status:** Implemented.

**FR-35 — Record management**

Protected endpoints shall list or update contact, volunteer, counseling, donation, subscriber, campaign, metric, AI enquiry, and member records where defined.

- **Status:** Partial in the frontend for counseling and volunteer; backend endpoints exist for more record types.
- **Limitation:** The administrative React view loads intelligence, enquiries, and members as complete tabs; counseling and volunteers are not fully presented in the visible tab set.

**FR-36 — Data export**

Authorized users shall be able to export supported resources as CSV.

- **Endpoint prefix:** `GET /api/admin/export/<resource_type>`.
- **Status:** Implemented for backend resource types as defined in `admin_routes.py`.

**FR-37 — Health check**

`GET /api/health` shall report API status, database connectivity, UTC server time, application name, and version.

---

# 4. Non-Functional Requirements

## 4.1 Performance

**NFR-01:** AI requests shall have a 30-second provider timeout for each Gemini candidate.

**NFR-02:** Database-backed API responses shall complete within a demonstrable one-second target for local test data and ordinary CRUD operations.

**NFR-03:** Frontend loading, submission, and chat states shall indicate ongoing activity rather than appearing to have completed.

**NFR-04:** Chat history should be limited to the latest 10 prior messages for Gemini context to limit prompt growth.

## 4.2 Security

**NFR-05:** Gemini, SMTP, Razorpay, Flask secret, JWT secret, and admin password values shall be loaded from environment variables and not bundled in frontend source.

**NFR-06:** Administrative passwords shall be stored using Werkzeug password hashing.

**NFR-07:** Administrative APIs shall validate JWT signature, expiration, account existence, and active status.

**NFR-08:** CORS origins shall be configurable and shall not use unrestricted wildcard API origins in the implemented factory.

**NFR-09:** Input strings shall be sanitized or validated at relevant backend routes.

**NFR-10:** SQLAlchemy parameterization shall prevent direct string SQL injection in normal ORM operations.

**NFR-11:** Rate limiting, MFA, account lockout, and secure-session cookies are proposed improvements and are not fully implemented.

## 4.3 Privacy

**NFR-12:** The system shall not expose API keys or credentials to React.

**NFR-13:** Member and counseling data shall not be transmitted to arbitrary third parties through frontend code.

**NFR-14:** The system shall implement consent, deletion, retention, and encryption-at-rest controls before it is described as a complete confidential counseling platform.

**Status note:** UI copy must not claim stronger confidentiality than the current database authorization model supports.

## 4.4 Reliability

**NFR-15:** Database writes shall use commit/rollback patterns in submission routes.

**NFR-16:** AI unavailable conditions shall not prevent known deterministic responses.

**NFR-17:** Email and payment failures shall be isolated from core database submission where possible.

**NFR-18:** API routes shall return JSON error messages for invalid input and unsupported operations.

## 4.5 Usability

**NFR-19:** Public actions shall include visible labels and direct counseling and helpline controls.

**NFR-20:** Forms shall identify required fields and show submission success or failure.

**NFR-21:** Chat and modal interfaces shall provide close, loading, and message-history states.

**NFR-22:** The interface shall use responsive layouts for mobile and desktop widths.

**NFR-23:** Crisis and counseling controls shall remain visually distinct from ordinary donation or engagement actions.

## 4.6 Maintainability

**NFR-24:** Backend responsibilities shall be grouped by Flask blueprints.

**NFR-25:** AI provider, RAG knowledge, tools, models, configuration, and routes shall remain separate modules.

**NFR-26:** Frontend route and modal state shall be isolated in `App.jsx` and reusable components.

**NFR-27:** Environment-dependent configuration shall not be hardcoded in frontend source.

## 4.7 Scalability

**NFR-28:** SQLAlchemy configuration shall permit replacement of SQLite with a supported production database.

**NFR-29:** The application shall separate API and AI provider operations from static frontend delivery.

**NFR-30:** SQLite and local-memory settings are suitable for prototype scale, not guaranteed high-volume production scale.

## 4.8 Testability

**NFR-31:** Core API behavior shall be verifiable using Flask test clients.

**NFR-32:** Backend test cases shall cover health, contact, volunteer, counseling, donation receipt, public data, and admin authentication.

**NFR-33:** AI test cases shall cover RAG retrieval, approved tool behavior, crisis routing, member recognition, enquiries, and analytics.

---

# 5. External Interface Requirements

## 5.1 User Interface

- React SPA
- Sticky public navigation
- Hash-based route content
- Counseling dialog
- AI assistant drawer
- Community member modal
- Donation modal
- Toast notifications
- Admin login and dashboard
- Responsive Tailwind CSS styles

## 5.2 Software Interfaces

| Interface | Software | Purpose |
|---|---|---|
| AI provider | Google Gemini REST API | Natural-language generation and tool calls |
| Email | SMTP | Optional confirmation and notification |
| Payment | Razorpay REST API | Optional order creation and signature verification |
| Database | SQLAlchemy | Relational persistence |
| Frontend API client | Fetch | JSON requests to Flask |

## 5.3 API Interface Summary

| Method | Endpoint | Implemented purpose |
|---|---|---|
| GET | `/api/health` | Health and database status |
| POST | `/api/contact` | Contact submission |
| POST | `/api/volunteer` | Volunteer application |
| POST | `/api/counseling/book` | Counseling booking |
| POST | `/api/donations/receipt` | Donation receipt |
| POST | `/api/donations/create-order` | Payment order |
| POST | `/api/donations/verify-payment` | Payment signature verification |
| GET | `/api/donations/receipt/<receipt_no>/html` | Printable receipt |
| GET | `/api/donations/verify/<receipt_no>` | Public receipt verification |
| POST | `/api/newsletter/subscribe` | Newsletter subscribe |
| POST | `/api/newsletter/unsubscribe` | Newsletter unsubscribe |
| GET | `/api/campaigns` | Campaign data |
| GET | `/api/impact-metrics` | Impact metrics |
| GET | `/api/faqs` | FAQ data |
| GET | `/api/quotients` | Quotient data |
| GET | `/api/testimonials` | Testimonials |
| GET | `/api/locations` | Locations |
| GET | `/api/foundation-info` | Foundation metadata |
| POST | `/api/ai/chat` | AI chat |
| GET | `/api/ai/suggestions` | Initial AI suggestions |
| GET | `/api/ai/rag-search` | Curated RAG search |
| GET | `/api/ai/recommendations` | Recommendations |
| POST | `/api/ai/enquire` | AI/community enquiry |
| POST | `/api/community/auth` | Member registration or recognition |
| GET | `/api/community/profile` | Member profile |
| PUT | `/api/community/profile` | Member update |
| POST | `/api/community/unsubscribe` | Member unsubscribe |
| GET | `/api/community/events` | Event list |
| POST | `/api/community/events/<slug>/register` | Event registration |
| POST | `/api/admin/login` | Admin login |
| GET | `/api/admin/me` | Current admin |
| GET | `/api/admin/dashboard-stats` | Dashboard statistics |
| GET | `/api/admin/contacts` | Contact records |
| PATCH | `/api/admin/contacts/<id>` | Update contact |
| GET | `/api/admin/volunteers` | Volunteer records |
| PATCH | `/api/admin/volunteers/<id>` | Update volunteer |
| GET | `/api/admin/counseling` | Counseling records |
| PATCH | `/api/admin/counseling/<id>` | Update counseling |
| GET | `/api/admin/donations` | Donation records |
| GET | `/api/admin/subscribers` | Subscriber records |
| PUT | `/api/admin/campaigns/<slug>` | Update campaign |
| PUT | `/api/admin/impact-metrics/<key>` | Update metric |
| GET | `/api/admin/export/<resource_type>` | CSV export |
| GET | `/api/admin/enquiries` | AI enquiries |
| PATCH | `/api/admin/enquiries/<id>` | Update enquiry |
| GET | `/api/admin/members` | Community members |
| GET | `/api/admin/ai-analytics` | AI and enquiry analytics |

## 5.4 Database Interface

SQLAlchemy shall map Python model classes to SQLite tables or a configured SQLAlchemy database.

Default database configuration points to `backend/karunam.db` or `backend/instance/karunam.db`, depending on the configured SQLAlchemy URI.

---

# 6. System Architecture

## 6.1 Frontend Architecture

`App.jsx` owns:

- public route state;
- counseling and donation modal state;
- AI drawer state;
- community member state;
- hash route synchronization.

Reusable components provide navigation, footer, public content, counseling, AI, member, donation, notifications, and floating actions. Public pages provide domain content and forms.

## 6.2 Backend Architecture

The Flask application factory:

1. loads configuration;
2. initializes SQLAlchemy and CORS;
3. registers route blueprints;
4. creates database tables;
5. seeds default data;
6. registers global error handlers.

## 6.3 Database Architecture

The database uses SQLAlchemy models and local SQLite by default.

```mermaid
erDiagram
  COMMUNITY_MEMBER ||--o{ AI_CHAT_SESSION : has
  AI_CHAT_SESSION ||--o{ AI_CHAT_MESSAGE : contains
  COMMUNITY_MEMBER ||--o{ AI_ENQUIRY : creates
  COMMUNITY_MEMBER {
    int id PK
    string member_ref UK
    string email UK
    string name
    string phone
    string city
    text interests_json
    text participation_history_json
    string auth_token
  }
  AI_CHAT_SESSION {
    int id PK
    string session_token UK
    int member_id FK
    string topic
  }
  AI_CHAT_MESSAGE {
    int id PK
    int session_id FK
    string sender
    text content
    text tool_calls_json
    text citations_json
  }
  AI_ENQUIRY {
    int id PK
    string enquiry_ref UK
    int member_id FK
    string name
    string email
    string category
    string urgency
    text message
    string status
  }
  COUNSELING_BOOKING {
    int id PK
    string booking_ref UK
    string name
    string phone
    string email
    boolean urgent_help_needed
    string status
  }
  VOLUNTEER_APPLICATION {
    int id PK
    string application_ref UK
    string name
    string email
    string phone
    string interest
  }
  CONTACT_MESSAGE {
    int id PK
    string name
    string email
    string subject
    text message
  }
  DONATION_RECEIPT {
    int id PK
    string receipt_no UK
    string donor_name
    string email
    float amount
    float tax_exempt_amount
  }
  COMMUNITY_EVENT {
    int id PK
    string slug UK
    string title
    int registered_count
  }
  CAMPAIGN {
    int id PK
    string slug UK
    string title
    float target_amount
    float raised_amount
  }
  IMPACT_METRIC {
    int id PK
    string metric_key UK
    string label
    int value
  }
  ADMIN_USER {
    int id PK
    string username UK
    string email UK
    string password_hash
    string role
  }
```

Relationships not represented in database foreign keys:

- `DonationReceipt` is not directly linked to `CommunityMember`.
- `VolunteerApplication` is not directly linked to `CommunityMember`.
- `CounselingBooking` is not directly linked to an AI session or community member.
- `CommunityEvent` registration is stored by incrementing registered count; no event-registration join table exists.

## 6.4 AI Integration

```mermaid
sequenceDiagram
  participant U as User
  participant F as React Frontend
  participant B as Flask AI Route
  participant E as AI Engine
  participant R as RAG Knowledge
  participant G as Gemini
  participant D as SQLAlchemy

  U->>F: Enter message
  F->>B: POST /api/ai/chat
  B->>E: process_message
  E->>D: Load member and chat session
  E->>R: Retrieve relevant chunks
  E->>G: Generate response with prompt and tools
  G-->>E: Text or approved tool call
  E->>D: Execute approved data tool
  E->>D: Store user and assistant messages
  E-->>B: Content, citations, actions
  B-->>F: JSON response
  F-->>U: Render response and actions
```

If Gemini cannot generate a result, the engine invokes deterministic grounded response logic.

## 6.5 Data Flow

```mermaid
flowchart TD
  V[Visitor Input] --> SV[Sanitize / Validate]
  SV --> BR[Flask Route]
  BR --> TM[SQLAlchemy Transaction]
  TM --> DB[(Persistent Data)]
  TM --> ES[Email Service Optional]
  BR --> AI[AI Engine Optional]
  AI --> KB[Curated Knowledge]
  AI --> LP[Gemini Provider Optional]
  LP --> AI
  AI --> BR
```

---

# 7. Use Case Specifications

## 7.1 Actors

```mermaid
usecaseDiagram
  actor Youth as Youth Visitor
  actor Volunteer as Volunteer Applicant
  actor Donor as Donor
  actor Member as Community Member
  actor Admin as Administrator

  Youth --> (Ask AI for Support)
  Youth --> (Book Counseling)
  Youth --> (Open Helpline)
  Youth --> (Use Breathing Exercise)
  Volunteer --> (Submit Volunteer Application)
  Donor --> (Generate Donation Receipt)
  Member --> (Register or Update Profile)
  Member --> (Subscribe or Unsubscribe)
  Admin --> (Log In)
  Admin --> (Review Enquiries)
  Admin --> (Update Counseling Status)
  Admin --> (View Dashboard)
```

## 7.2 UC-01 Ask AI for Support

**Actors:** Youth visitor  
**Precondition:** AI interface is open.  
**Main flow:**

1. Visitor enters a message.
2. Frontend sends the message to `/api/ai/chat`.
3. Backend creates or retrieves a chat session.
4. Backend retrieves relevant RAG chunks.
5. Backend recognizes crisis keywords or calls Gemini.
6. Backend executes only declared tool calls.
7. Backend persists both messages.
8. Frontend renders the response and any navigation action.

**Alternative flow:**  

- Gemini unavailable: the deterministic grounded fallback answers supported questions.
- Empty or oversized message: the API returns HTTP 400.
- Backend exception: the API returns a generic temporary-unavailability message.

**Postcondition:** Chat session and messages are persisted.

**Limitation:** The AI does not diagnose clinical conditions or assess crisis severity independently.

## 7.3 UC-02 Request Counseling

**Actors:** Youth visitor  
**Precondition:** The counseling dialog is open.  
**Main flow:**

1. Visitor enters name or alias and phone.
2. Visitor optionally supplies email and support details.
3. Visitor optionally marks acute distress.
4. Frontend submits the request.
5. Backend validates and sanitizes fields.
6. Backend creates a unique booking reference.
7. Backend persists the booking.
8. Backend attempts email notifications.
9. Frontend shows confirmation.

**Alternative flow:**

- Invalid phone or email: return HTTP 400.
- Database error: rollback and return HTTP 500.
- Urgent flag: set status `urgent`.

**Postcondition:** A counseling booking exists.

**Limitation:** The use case ends at request intake; it does not create a scheduled appointment or prove counselor assignment.

## 7.4 UC-03 Use Emergency and Helpline Links

**Actors:** Youth visitor  
**Precondition:** Counseling dialog or crisis response is visible.  
**Main flow:**

1. Visitor opens the helpline tab.
2. Visitor activates phone or WhatsApp.
3. The browser invokes the external application or telephony link.

**Postcondition:** No database event is created for external dial or call success.

**Limitation:** Foundation availability and government helpline availability are not dynamically checked.

## 7.5 UC-04 Community Member Registration

**Actors:** Community member  
**Main flow:**

1. Member supplies email and optional details.
2. Backend validates email.
3. Backend creates or recognizes a member.
4. Backend creates or returns a member token.
5. Frontend stores email and token in local storage.

**Alternative flow:** Existing member is recognized and participation history is updated.

**Postcondition:** Member profile and history exist.

**Limitation:** Email fallback weakens profile authentication.

## 7.6 UC-05 Submit Volunteer Application

**Actors:** Volunteer applicant  
**Main flow:**

1. User enters personal, availability, and interest details.
2. Backend validates required fields and formats.
3. Backend creates a unique reference.
4. Backend persists the application.
5. Backend attempts a confirmation email.

**Postcondition:** Volunteer application is stored.

## 7.7 UC-06 Generate Donation Receipt

**Actors:** Donor  
**Main flow:**

1. Donor enters name, email, PAN, address, amount, cause, frequency, and transaction reference.
2. Backend validates input.
3. Backend creates a receipt number.
4. Backend calculates 50 percent as the displayed eligible exemption amount.
5. Backend stores and optionally updates campaign and meal metrics.
6. Backend attempts an email.
7. Frontend provides the receipt URL.

**Postcondition:** DonationReceipt is stored.

**Limitation:** A tax certificate is not validated against a tax authority.

## 7.8 UC-07 Administrator Reviews Enquiries

**Actors:** Administrator  
**Precondition:** Valid JWT and active admin account.  
**Main flow:**

1. Administrator logs in.
2. Backend issues JWT.
3. Frontend loads dashboard, analytics, enquiries, and member data.
4. Administrator filters or selects an enquiry.
5. Administrator updates status, notes, or assignment.
6. Backend commits changes.

**Alternative flow:** Missing or expired token produces HTTP 401.

---

# 8. Data Requirements

## 8.1 Entity Summary

| Entity | Purpose | Key relations |
|---|---|---|
| ContactMessage | General contact enquiries | None |
| VolunteerApplication | Volunteer registration | None |
| CounselingBooking | Counseling request and status | None |
| DonationReceipt | Donation and receipt records | None |
| NewsletterSubscriber | Newsletter subscription | None |
| Campaign | Public fundraising campaign | None |
| ImpactMetric | Public impact counters | None |
| AdminUser | Administrative identity | None |
| AuditLog | Model exists for audit records | Optional user ID |
| CommunityMember | Member profile and preferences | Chat sessions and enquiries |
| AIEnquiry | AI/community support enquiry | Optional member |
| AIChatSession | Chat session | Optional member and messages |
| AIChatMessage | Chat message | Session |
| CommunityEvent | Event and workshop | No join table |

## 8.2 Core Attributes

### 8.2.1 CounselingBooking

- `id`
- `booking_ref`
- `name`
- `phone`
- `email`
- `age_group`
- `session_type`
- `preferred_time`
- `city`
- `concern`
- `urgent_help_needed`
- `status`
- `assigned_counselor`
- `counselor_notes`
- `created_at`

### 8.2.2 AIChatSession

- `id`
- `session_token`
- `member_id`
- `topic`
- `created_at`
- `updated_at`

### 8.2.3 AIChatMessage

- `id`
- `session_id`
- `sender`
- `content`
- `tool_calls_json`
- `citations_json`
- `created_at`

### 8.2.4 AIEnquiry

- `id`
- `enquiry_ref`
- `member_id`
- `name`
- `email`
- `phone`
- `category`
- `urgency`
- `message`
- `ai_summary`
- `ai_suggested_response`
- `source`
- `status`
- `assigned_admin`
- `admin_notes`
- `admin_reply`
- `resolved_at`
- `created_at`

## 8.3 Data Storage and Retention

- SQLite is used for local storage unless `DATABASE_URL` is configured.
- Chat messages, member information, counseling concerns, and AI enquiries are stored in plaintext database columns unless database-level encryption or application encryption is introduced.
- No implemented retention schedule deletes chat or counseling records.
- No implemented data subject deletion workflow exists across all models.
- No implemented audit log write is documented for ordinary counseling or chat updates.

## 8.4 Data Integrity

- Unique constraints include member email, member reference, receipt number, booking reference, campaign slug, event slug, and admin username/email.
- External references use SQLAlchemy relationships where implemented.
- JSON text fields are used for member interests, skills, preferred causes, participation history, AI tool calls, and citations.

---

# 9. System Constraints and Limitations

## 9.1 Implemented Constraints

1. Gemini and external APIs depend on internet access.
2. The default SQLite database is not intended to guarantee production-grade concurrency.
3. Gemini responses may be incorrect or incomplete.
4. Crisis detection is keyword-based and cannot infer all crisis conditions.
5. Counseling booking does not confirm a counselor, room, appointment time, or clinician.
6. The system does not verify counselor qualifications or professional licenses.
7. Email delivery is optional or simulated.
8. Razorpay verification is sandbox-compatible and does not replace a complete merchant/payment reconciliation process.
9. Community profile authorization is incomplete.
10. Chat data and sensitive counseling text have no implemented encryption-at-rest or retention policy.
11. The UI has no implemented under-18 consent or guardian workflow.
12. The admin frontend does not provide complete counseling and volunteer management tabs despite backend list/update endpoints.
13. Impact metrics and campaign values may originate from seeded or administratively editable data and should not be presented as independently verified outcomes.
14. Public 80G or tax claims require jurisdictional and foundation documentation verification outside the software.

## 9.2 Implemented versus Planned Discrepancies

| Area | Implementation evidence | Not implemented |
|---|---|---|
| Counseling | Booking intake, urgent flag, database record | Real appointment scheduling and confirmed counselor |
| Crisis support | Keyword routing and helpline links | Clinical triage or emergency dispatch |
| Confidentiality | Secret handling and optional privacy UI | Encryption-at-rest, consent, retention, audit policy |
| Gemini | Backend provider and fallback | Clinical correctness guarantee |
| Admin | JWT login and record APIs | Full role-specific counseling UI |
| Community member | Email/token recognition | Strong password or MFA authentication |
| Donation | Receipt and verification | Independent tax authority validation |
| 24/7 claim | Link and UI text | Dynamic staff availability verification |

---

# 10. Future Enhancements

## 10.1 Recommended Before Production

- implement role-based counselor access;
- implement real appointment slots and counselor assignment;
- implement urgent-response SLA and escalation queue;
- add consent for under-18 and adult users;
- add encryption-at-rest and documented retention;
- replace email-based member profile lookup with robust authentication;
- add MFA, rate limiting, lockout, CSRF controls as appropriate;
- add secure token storage or HTTP-only cookie sessions;
- add audit logging for all administrative and counseling changes;
- replace deterministic crisis keyword detection with a reviewed escalation protocol;
- add verified counselor credentials and availability;
- add response-time and outcome measurement;
- migrate from SQLite to a managed relational database;
- conduct privacy, accessibility, and penetration review.

## 10.2 Optional Product Enhancements

- approved-language support;
- counselor calendar integration;
- asynchronous follow-up notifications;
- minimal-risk self-assessment with human confirmation;
- semantic vector RAG;
- analytics with privacy-preserving aggregation;
- downloadable PDFs for receipts and case records;
- internationalization.

These enhancements are proposed and are not implementation requirements in the current version.

---

# 11. Traceability and Verification

## 11.1 Requirement Traceability Matrix

| Requirement | Source implementation | Verification |
|---|---|---|
| FR-03–FR-08 | `CounselingModal.jsx`, `counseling_routes.py` | Backend counseling tests |
| FR-09–FR-18 | `ai_routes.py`, `agent.py`, `llm_provider.py`, `rag_knowledge.py`, `tools.py` | AI/RAG/community tests |
| FR-19–FR-23 | `community_routes.py`, `models.py` | Community tests |
| FR-24–FR-27 | Contact, volunteer, and newsletter routes | API tests |
| FR-28–FR-31 | Campaign routes and donation routes | Public-data and receipt tests |
| FR-32–FR-36 | `admin_routes.py`, `AdminPage.jsx` | Admin login and management tests |
| FR-37 | `health_routes.py` | Health test |

## 11.2 Verification Summary

The project’s existing backend test suite is organized under `backend/tests/test_api.py` and `backend/tests/test_ai_community.py`.

The 15-test suite covers:

- health check;
- contact submission;
- volunteer submission;
- counseling booking;
- donation receipt and verification;
- newsletter;
- public data;
- admin authentication;
- RAG retrieval;
- tool execution;
- AI chat;
- crisis keyword routing;
- community member registration;
- enquiry creation;
- AI analytics.

The frontend production build and lint commands are defined in `package.json`.

The SRS requirement count and implemented status should be reconciled in final academic review because UI components and backend APIs do not always have equal maturity.

---

# 12. Implementation Discrepancy Report

The following discrepancies were identified during source and documentation cross-check:

1. The previous README template has been replaced, but naming such as “production-ready” in backend comments and “24/7” in UI text is more operational than technically demonstrated.
2. The frontend counseling form allows an under-18 option, but no safeguarding or guardian consent workflow exists.
3. The counseling route attempts notifications but does not verify counselor assignment or delivery.
4. The AI crisis function is keyword-based and does not perform clinical risk assessment.
5. AI chat can store sensitive text and is not covered by an explicit encryption or retention policy.
6. Member profile lookup accepts email or token fallback, so email possession may retrieve a profile.
7. The admin frontend does not expose complete counseling and volunteer tabs even though backend endpoints exist.
8. The public receipt flow can create a receipt after a supplied transaction reference but does not verify every payment with Razorpay before receipt creation.
9. SQLite is the default database, not a production distributed database.
10. Seeded impact values and UI campaign figures should be identified as sample or current organization data rather than independent research outcomes.

These discrepancies are intentionally documented because they affect correctness, security, and academic defensibility.

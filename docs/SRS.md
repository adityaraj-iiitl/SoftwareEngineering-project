# Software Requirements Specification

## 1. Project scope

The system is a youth emotional-support and community-engagement platform for Karunam Welfare Foundation. Its primary objective is to reduce barriers to confidential counseling and urgent emotional support.

## 2. Intended users

- Students and young people seeking support
- Parents or guardians seeking counseling information
- Volunteers and community members
- Counselors and foundation coordinators
- Administrators

## 3. Functional requirements

FR-1: The public site shall explain the youth emotional-support problem and show a clear counseling action.

FR-2: A visitor shall be able to book a confidential counseling session and receive a booking reference.

FR-3: Urgent counseling requests shall be marked and routed as urgent in the admin portal.

FR-4: The AI assistant shall answer questions about support, counseling, volunteering, donations, and foundation programs.

FR-5: The AI assistant shall detect crisis language and direct the visitor to the helpline and counseling workflow.

FR-6: The AI assistant shall ask for clarification when a request is vague and shall decline unrelated topics.

FR-7: The backend shall validate contact, volunteer, and counseling input and return actionable errors.

FR-8: The community member flow shall persist and retrieve member preferences.

FR-9: Administrators shall authenticate using JWT and manage counseling, volunteer, donation, and enquiry records.

FR-10: The system shall generate and verify donation receipts when relevant.

## 4. Non-functional requirements

- API secrets and keys shall remain in environment variables.
- The interface shall be responsive and keyboard usable.
- Backend failures shall not expose implementation details or credentials.
- Data shall persist in a relational database.
- The Gemini integration shall have a grounded offline fallback.
- The system shall include automated tests for core workflows.

## 5. Requirement traceability

| Requirement | Implementation |
|---|---|
| FR-1 | Problem-focused landing hero and counseling actions |
| FR-2 | Counseling modal and `/api/counseling/book` |
| FR-3 | Urgent counseling status and admin counseling endpoint |
| FR-4 | `/api/ai/chat`, RAG knowledge, and approved tools |
| FR-5 | Crisis detection in the AI engine and counseling action |
| FR-6 | Domain prompt boundaries and deterministic fallback |
| FR-7 | Flask route validation and frontend form states |
| FR-8 | Community member model and profile endpoints |
| FR-9 | JWT admin login and protected management endpoints |
| FR-10 | Donation receipt and verification endpoints |

from pathlib import Path
from datetime import date

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.shared import Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

from pptx import Presentation
from pptx.util import Inches as PInches, Pt as PPt
from pptx.dml.color import RGBColor as PRGB
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "project-documentation"
DIAGRAMS = OUT / "diagrams"
FILES = Path.home() / ".copilot" / "session-state" / "06e4ead2-3944-4514-a0bd-86ddaa1b6d5d" / "files"
DIAGRAMS.mkdir(parents=True, exist_ok=True)

NAVY = "14213D"
INDIGO = "4F46E5"
ROSE = "BE123C"
TEAL = "0F766E"
OFFWHITE = "F7F8FC"
SLATE = "334155"
LIGHT = "E8EDF6"


def set_repeat_table_header(row):
    trPr = row._tr.get_or_add_trPr()
    tblHeader = OxmlElement("w:tblHeader")
    tblHeader.set(qn("w:val"), "true")
    trPr.append(tblHeader)


def set_cell_shading(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tcPr.append(shd)


def add_page_number(section):
    footer = section.footer
    paragraph = footer.paragraphs[0]
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = paragraph.add_run("Page ")
    run.font.size = Pt(9)
    fldChar1 = OxmlElement("w:fldChar")
    fldChar1.set(qn("w:fldCharType"), "begin")
    instrText = OxmlElement("w:instrText")
    instrText.set(qn("xml:space"), "preserve")
    instrText.text = "PAGE"
    fldChar2 = OxmlElement("w:fldChar")
    fldChar2.set(qn("w:fldCharType"), "end")
    run._r.append(fldChar1)
    run._r.append(instrText)
    run._r.append(fldChar2)


def add_toc(paragraph):
    run = paragraph.add_run()
    fldChar = OxmlElement("w:fldChar")
    fldChar.set(qn("w:fldCharType"), "begin")
    instrText = OxmlElement("w:instrText")
    instrText.set(qn("xml:space"), "preserve")
    instrText.text = "TOC \\o \"1-3\" \\h \\z \\u"
    fldChar2 = OxmlElement("w:fldChar")
    fldChar2.set(qn("w:fldCharType"), "separate")
    fldChar3 = OxmlElement("w:t")
    fldChar3.text = "Right-click and choose Update Field to display the table of contents."
    fldChar4 = OxmlElement("w:fldChar")
    fldChar4.set(qn("w:fldCharType"), "end")
    run._r.append(fldChar)
    run._r.append(instrText)
    run._r.append(fldChar2)
    run._r.append(fldChar3)
    run._r.append(fldChar4)


def add_heading(doc, text, level=1):
    heading = doc.add_heading(text, level=level)
    heading.style = doc.styles[f"Heading {level}"]
    return heading


def add_table(doc, headers, rows, widths=None):
    table = doc.add_table(rows=1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = "Table Grid"
    for i, header in enumerate(headers):
        cell = table.rows[0].cells[i]
        cell.text = header
        set_cell_shading(cell, NAVY)
        for paragraph in cell.paragraphs:
            for run in paragraph.runs:
                run.font.bold = True
                run.font.color.rgb = RGBColor(255, 255, 255)
                run.font.size = Pt(8)
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    set_repeat_table_header(table.rows[0])
    for ridx, row in enumerate(rows):
        cells = table.add_row().cells
        for i, value in enumerate(row):
            cells[i].text = str(value)
            cells[i].vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            if ridx % 2:
                set_cell_shading(cells[i], "EEF2F7")
            for paragraph in cells[i].paragraphs:
                paragraph.paragraph_format.space_after = Pt(1)
                for run in paragraph.runs:
                    run.font.size = Pt(8)
    if widths:
        for row in table.rows:
            for i, width in enumerate(widths):
                row.cells[i].width = Inches(width)
    doc.add_paragraph()
    return table


def add_bullets(doc, items):
    for item in items:
        doc.add_paragraph(item, style="List Bullet")


def create_srs():
    doc = Document()
    section = doc.sections[0]
    section.top_margin = Inches(0.65)
    section.bottom_margin = Inches(0.65)
    section.left_margin = Inches(0.75)
    section.right_margin = Inches(0.75)
    add_page_number(section)

    styles = doc.styles
    styles["Normal"].font.name = "Aptos"
    styles["Normal"].font.size = Pt(9)
    styles["Normal"].paragraph_format.space_after = Pt(5)
    for level, size in [(1, 20), (2, 14), (3, 11)]:
        style = styles[f"Heading {level}"]
        style.font.name = "Aptos Display"
        style.font.color.rgb = RGBColor.from_string(NAVY)
        style.font.size = Pt(size)

    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title.add_run("\n\nKARUNAM").bold = True
    title.runs[-1].font.name = "Aptos Display"
    title.runs[-1].font.size = Pt(30)
    title.runs[-1].font.color.rgb = RGBColor.from_string(NAVY)
    sub = doc.add_paragraph()
    sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = sub.add_run("SOFTWARE REQUIREMENTS SPECIFICATION")
    run.bold = True
    run.font.size = Pt(20)
    run.font.color.rgb = RGBColor.from_string(INDIGO)
    sub2 = doc.add_paragraph()
    sub2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    sub2.add_run("Student-Focused Support Ecosystem").italic = True
    sub2.runs[0].font.size = Pt(12)
    sub2.runs[0].font.color.rgb = RGBColor.from_string(SLATE)
    meta = doc.add_paragraph()
    meta.alignment = WD_ALIGN_PARAGRAPH.CENTER
    meta.add_run(f"\nDocument Version: 2.0\nStatus: Updated from implementation\nPrepared: {date.today().strftime('%d %B %Y')}")

    doc.add_page_break()
    add_heading(doc, "Document Control", 1)
    add_table(doc,
        ["Item", "Description"],
        [
            ["Project name", "Karunam Welfare Foundation — Student-Focused Support Ecosystem"],
            ["Document", "Software Requirements Specification"],
            ["Document version", "2.0"],
            ["Implementation status", "Prototype / academic implementation"],
            ["Frontend", "React 19, Vite, Tailwind CSS"],
            ["Backend", "Python, Flask, Flask-SQLAlchemy"],
            ["Database", "SQLite by default; SQLAlchemy-compatible database URL"],
            ["AI assistance", "OpenRouter openrouter/free for the main assistant; optional Gemini-ready MentorMatch endpoints"],
            ["RAG", "Curated in-memory keyword/TF-IDF knowledge retrieval for the main assistant"],
        ])

    add_heading(doc, "Table of Contents", 1)
    p = doc.add_paragraph()
    add_toc(p)
    doc.add_page_break()

    add_heading(doc, "1. Introduction", 1)
    add_heading(doc, "1.1 Purpose", 2)
    doc.add_paragraph(
        "This SRS defines the functional behavior, interfaces, data requirements, architecture, quality attributes, "
        "limitations, and verification of the implemented Karunam web application. It is intended for academic evaluation "
        "and for developers and foundation staff maintaining the system."
    )
    add_heading(doc, "1.2 Project Scope", 2)
    doc.add_paragraph(
        "Karunam is a centralized student-focused support ecosystem that connects users with public information, emotional "
        "support pathways, counseling booking, the Karunam AI assistant, community and volunteer engagement, donations, and "
        "administrative management. The system is not a diagnostic system, emergency dispatch platform, licensed counseling "
        "service, or substitute for professional care."
    )
    add_heading(doc, "1.3 Intended Audience", 2)
    add_bullets(doc, [
        "Software engineering evaluators and faculty supervisors.",
        "Developers, testers, and project maintainers.",
        "Foundation operational and administrative staff.",
        "Students reviewing the system's intended support pathways.",
    ])
    add_heading(doc, "1.4 Definitions and Abbreviations", 2)
    add_table(doc, ["Term", "Definition"],
              [
                  ["API", "Application Programming Interface."],
                  ["CORS", "Cross-Origin Resource Sharing."],
                  ["JWT", "JSON Web Token used for administrative session authorization."],
                  ["RAG", "Retrieval-Augmented Generation: retrieving relevant source context before model generation."],
                  ["SQLite", "Default local relational database."],
                  ["SQLAlchemy", "Python ORM used for database access."],
                  ["OpenRouter", "External model routing service used by the main AI assistant."],
                  ["Gemini-ready", "MentorMatch endpoint support configured for Gemini APIs; operational use requires GEMINI_API_KEY."],
              ], [1.2, 5.5])
    add_heading(doc, "1.5 References", 2)
    add_bullets(doc, [
        "Project README: README.md",
        "Backend setup: backend/README.md",
        "Approved presentation guide: docs/FIVE_SLIDE_PRESENTATION.md",
        "Application shell: src/App.jsx",
        "Backend application factory: backend/app/__init__.py",
        "Database models: backend/app/models/models.py",
        "AI provider: backend/app/ai/llm_provider.py",
        "RAG knowledge: backend/app/ai/rag_knowledge.py",
    ])

    add_heading(doc, "2. Overall Description", 1)
    add_heading(doc, "2.1 Product Perspective", 2)
    doc.add_paragraph(
        "The React single-page application communicates with Flask through JSON REST endpoints. Flask persists records with "
        "SQLAlchemy and SQLite. The main AI assistant retrieves curated context, calls approved tools, and sends prompts to "
        "OpenRouter. Optional payment and email integrations are controlled by environment variables."
    )
    add_heading(doc, "2.2 Product Objectives", 2)
    add_bullets(doc, [
        "Reduce fragmented access to support information and counseling pathways.",
        "Provide an informational, empathetic AI assistant with retrieval grounding and crisis escalation.",
        "Allow visitors to submit counseling, contact, volunteer, community, and donation requests.",
        "Give authorized staff a dashboard for reviewing and updating operational records.",
        "Provide a prototype hybrid mentor recommendation workflow under MentorMatch.",
    ])
    add_heading(doc, "2.3 Target Users", 2)
    add_table(doc, ["User", "Characteristics", "Primary Use"],
              [
                  ["Student or youth visitor", "May need support information or counseling navigation", "Explore help, ask AI, book counseling"],
                  ["Community member", "Optional stored profile and preferences", "Register, update profile, join events"],
                  ["Volunteer", "Student or professional applicant", "Submit interest and receive follow-up"],
                  ["Donor", "Needs receipt and 80G information", "Submit donation receipt and verify payment"],
                  ["Administrator", "Authorized staff member", "Review and update records"],
                  ["Mentor platform visitor", "Student seeking career mentoring", "Create profile and view ranked mentor matches"],
              ])
    add_heading(doc, "2.4 Operating Environment", 2)
    add_bullets(doc, [
        "Modern desktop and mobile browser.",
        "Frontend: Node.js, Vite, React 19, Tailwind CSS.",
        "Backend: Python 3 and Flask.",
        "Default database: SQLite.",
        "External: OpenRouter API, optional Gemini API, optional Razorpay, optional SMTP.",
    ])
    add_heading(doc, "2.5 Constraints and Dependencies", 2)
    add_bullets(doc, [
        "API credentials remain outside frontend source code.",
        "Frontend navigation uses hash routes.",
        "The main assistant requires OPENROUTER_API_KEY for model-generated answers; grounded and crisis fallbacks have deterministic behavior.",
        "Mentor Gemini calls require GEMINI_API_KEY.",
        "ChromaDB is optional and is not currently guaranteed by the project dependency environment.",
        "No external platform should be described as clinically verified unless separately confirmed.",
    ])
    add_heading(doc, "2.6 Assumptions", 2)
    add_bullets(doc, [
        "Internet access exists for external AI and payment services.",
        "Foundation staff provide the operational follow-up described in the UI.",
        "SQLite is suitable for local and prototype use.",
        "Supabase PostgreSQL is a future direction, not an implemented database integration.",
    ])

    add_heading(doc, "3. Problem Statement", 1)
    doc.add_paragraph(
        "Students and young people may experience academic pressure, emotional distress, uncertainty, or fragmented access "
        "to support. Stigma, privacy concerns, unclear service locations, and disconnected resources can delay a first step "
        "toward help. Karunam centralizes relevant information, counseling intake, crisis guidance, community resources, "
        "volunteer opportunities, and administrative follow-up to reduce this accessibility gap."
    )

    add_heading(doc, "4. Proposed System", 1)
    doc.add_paragraph(
        "The proposed system is a unified student-facing web ecosystem with a calm, professional interface and a protected "
        "administration portal. It separates public support journeys from staff management and keeps provider credentials "
        "on the backend."
    )

    add_heading(doc, "5. Functional Requirements", 1)
    requirements = [
        ("FR-01", "Hash-route navigation", "Visitor", "Frontend loaded", "The system renders home, about, activities, get involved, contact, mentor, and admin routes.", "Active route is rendered consistently.", "High"),
        ("FR-02", "Public support information", "Visitor", "Application available", "Display programs, campaigns, impact, helplines, and support resources.", "Visitor can access relevant content.", "High"),
        ("FR-03", "Counseling booking", "Student or visitor", "Valid name and phone", "Validate and store a counseling request; generate CARE reference.", "Booking is confirmed or actionable error is returned.", "High"),
        ("FR-04", "Urgent counseling routing", "Student or visitor", "Urgent option selected", "Mark booking urgent and expose it in protected admin views.", "Urgent record is stored and prioritized for follow-up.", "High"),
        ("FR-05", "Helpline access", "Student or visitor", "Support interface open", "Display phone and WhatsApp links and national mental health helplines.", "Visitor can initiate external communication.", "High"),
        ("FR-06", "AI chat", "Student or visitor", "Valid message", "Retrieve context and return a supportive Karunam-grounded response or provider error.", "Response, actions, and citations are returned.", "High"),
        ("FR-07", "Crisis interaction routing", "Distressed visitor", "Crisis terms detected", "Use deterministic crisis guidance and direct the visitor to counseling/helplines.", "No diagnosis or fabricated clinical claim is made.", "High"),
        ("FR-08", "Contact and volunteer forms", "Visitor", "Valid required fields", "Validate, persist, and return request references.", "Records are available to administration.", "High"),
        ("FR-09", "Community member profile", "Community member", "Member identity supplied", "Authenticate/register and maintain preferences and participation history.", "Profile is stored or securely rejected.", "Medium"),
        ("FR-10", "Community events", "Community member", "Event exists", "List and accept event registration.", "Registration count and member participation are updated.", "Medium"),
        ("FR-11", "Donation receipt", "Donor", "Valid receipt fields", "Create receipt, calculate eligible exemption, and render printable HTML.", "Receipt is stored and verifiable.", "Medium"),
        ("FR-12", "Payment order verification", "Donor", "Razorpay credentials and payment data", "Create or verify a payment when configured.", "Verified payment state is recorded.", "Medium"),
        ("FR-13", "Admin authentication", "Administrator", "Valid credentials", "Authenticate and issue a 24-hour-configurable JWT.", "Authorized staff can access protected endpoints.", "High"),
        ("FR-14", "Admin operations", "Administrator", "Valid JWT", "List and update counseling, contact, volunteer, enquiry, member, and campaign records.", "Record status is updated and audit data is maintained where applicable.", "High"),
        ("FR-15", "Admin export", "Administrator", "Valid JWT", "Export supported operational resources as CSV.", "CSV file is returned.", "Medium"),
        ("FR-16", "Mentor profile management", "Administrator", "Valid input", "Create, edit, deactivate, and view mentor profiles.", "Mentor data is persisted and vector synchronization is attempted.", "Medium"),
        ("FR-17", "Student mentor profile", "Student", "Structured profile supplied", "Create or update a student profile.", "Profile JSON and optional conversation data are stored.", "Medium"),
        ("FR-18", "Mentor ranking", "Student", "Student profile and active mentors", "Perform hybrid score ranking and return top five.", "Recommendations are returned with reasons and gaps.", "High"),
        ("FR-19", "Mentor feedback", "Student", "mentor_id supplied", "Store useful/not-useful, saved, unsuitable reason, or connection status.", "Feedback is persisted.", "Medium"),
    ]
    add_table(doc, ["ID", "Requirement", "Actor", "Preconditions", "Expected behavior", "Postcondition", "Priority"],
              requirements, [0.55, 1.2, 0.85, 1.15, 2.35, 1.35, 0.55])

    add_heading(doc, "6. Non-Functional Requirements", 1)
    nfr = [
        ("NFR-01 Performance", "Public API responses should normally return within 2 seconds for local database operations. External AI calls have provider timeouts."),
        ("NFR-02 Security", "Credentials must remain in environment variables; secrets must not be emitted in API responses."),
        ("NFR-03 Privacy", "The UI must not promise absolute anonymity or clinical confidentiality. Counseling records are protected only by implemented API and operational controls."),
        ("NFR-04 Reliability", "Provider failures must return explicit errors; the system must not present fallback text as a successful AI response."),
        ("NFR-05 Usability", "Responsive layouts and visible loading, empty, error, confirmation, and validation states shall be provided."),
        ("NFR-06 Maintainability", "Backend functionality should remain organized into blueprints, models, services, AI, and utilities."),
        ("NFR-07 Scalability", "SQLite is the prototype default; PostgreSQL compatibility is preserved through SQLAlchemy."),
        ("NFR-08 Compatibility", "The frontend shall work in current desktop and mobile browsers."),
        ("NFR-09 Accessibility", "Interactive controls should support keyboard focus and descriptive labels; this should receive further formal audit."),
    ]
    add_table(doc, ["Requirement", "Specification"], nfr, [1.6, 5.5])

    add_heading(doc, "7. System Architecture", 1)
    doc.add_picture(str(DIAGRAMS / "architecture.png"), width=Inches(6.5))
    doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap = doc.add_paragraph("Figure 1 — Implemented system architecture")
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for run in cap.runs:
        run.italic = True
        run.font.size = Pt(8)
    add_bullets(doc, [
        "Frontend layer: React/Vite components call Flask JSON endpoints.",
        "Backend layer: Flask application factory and modular route blueprints.",
        "AI layer: OpenRouter provider for the main assistant; optional Gemini endpoints for MentorMatch.",
        "RAG layer: curated knowledge chunks ranked by exact keywords and normalized token overlap.",
        "Database: SQLAlchemy models with SQLite by default.",
        "External services: Razorpay and SMTP are optional and environment-configured.",
    ])

    add_heading(doc, "8. Data Flow", 1)
    doc.add_picture(str(DIAGRAMS / "ai_dataflow.png"), width=Inches(6.5))
    cap = doc.add_paragraph("Figure 2 — Student request and AI/RAG data flow")
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_bullets(doc, [
        "The React UI validates basic input and calls an /api endpoint.",
        "Flask sanitizes and validates payload fields before database operations.",
        "The AI route retrieves relevant curated chunks and builds a grounded system prompt.",
        "Grounded or crisis queries may use deterministic responses; otherwise the provider receives the conversation.",
        "Provider status and failures are handled explicitly; chat messages are persisted for valid sessions.",
    ])

    add_heading(doc, "9. Use Cases", 1)
    add_table(doc, ["Use Case", "Primary Actor", "Main Flow", "Alternative / Exceptional Flow"],
              [
                  ["UC-01 Access platform", "Visitor", "Open home page; navigate by hash routes", "Unknown route defaults to home"],
                  ["UC-02 Ask AI", "Visitor", "Submit message; receive RAG-grounded or model response", "Missing provider key or provider error returns 503"],
                  ["UC-03 Book counseling", "Student", "Submit valid booking; receive CARE reference", "Invalid data produces 400; storage failure produces 500"],
                  ["UC-04 Explore resources", "Visitor", "View campaigns, activities, FAQs, impact, and locations", "Unavailable backend is handled by frontend fallback states"],
                  ["UC-05 Volunteer", "Volunteer applicant", "Submit application; receive VOL reference", "Invalid email or phone produces 400"],
                  ["UC-06 Manage platform", "Administrator", "Authenticate; review/update operational records", "Expired or malformed JWT produces 401"],
                  ["UC-07 Find mentor", "Student", "Edit profile; rank top five mentor candidates", "Missing Gemini key is reported; ranking remains functional"],
              ])
    doc.add_picture(str(DIAGRAMS / "usecase.png"), width=Inches(6.2))
    cap = doc.add_paragraph("Figure 3 — Use case diagram")
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER

    add_heading(doc, "10. Database Design", 1)
    entities = [
        ("ContactMessage", "contact_messages", "Contact name, email, phone, subject, message, status"),
        ("VolunteerApplication", "volunteer_applications", "Applicant, interest, city, availability, status"),
        ("CounselingBooking", "counseling_bookings", "CARE reference, contact, concern, urgent flag, status"),
        ("DonationReceipt", "donation_receipts", "Receipt number, PAN, amount, payment, 80G eligibility"),
        ("NewsletterSubscriber", "newsletter_subscribers", "Email and active subscription state"),
        ("Campaign", "campaigns", "Slug, target/raised amount, impact, active state"),
        ("ImpactMetric", "impact_metrics", "Label, value, suffix, category"),
        ("AdminUser", "admin_users", "Username, password hash, role, active state"),
        ("AuditLog", "audit_logs", "User, action, details, IP"),
        ("CommunityMember", "community_members", "Identity, interests, skills, preferences, history"),
        ("AIEnquiry", "ai_enquiries", "Member, category, urgency, summary, status"),
        ("AIChatSession", "ai_chat_sessions", "Member, session token, topic"),
        ("AIChatMessage", "ai_chat_messages", "Session, sender, content, tool/citation JSON"),
        ("CommunityEvent", "community_events", "Event metadata, capacity, registered count"),
        ("Mentor", "mentors", "Education, company, experience, skills, mentorship areas"),
        ("StudentProfile", "student_profiles", "Profile JSON and optional conversation JSON"),
        ("MentorshipFeedback", "mentorship_feedback", "Student, mentor, useful/saved/status/reason"),
    ]
    add_table(doc, ["Entity", "Table", "Important Data"], entities, [1.55, 1.8, 3.7])
    doc.add_picture(str(DIAGRAMS / "er.png"), width=Inches(6.4))
    cap = doc.add_paragraph("Figure 4 — Principal entity relationships")
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    doc.add_paragraph(
        "Principal relationships include CommunityMember to AIChatSession, AIChatSession to AIChatMessage, CommunityMember "
        "to AIEnquiry, and StudentProfile/Mentor to MentorshipFeedback. Existing foreign-key relationships are implemented "
        "directly in SQLAlchemy models."
    )

    add_heading(doc, "11. AI and RAG Design", 1)
    add_heading(doc, "11.1 Main Assistant", 2)
    doc.add_paragraph(
        "The main assistant uses OpenRouter's openrouter/free chat-completions route. The provider abstraction performs "
        "timeout and status handling and returns explicit categories for missing credentials, authentication, rate limits, "
        "network, and invalid responses."
    )
    add_heading(doc, "11.2 Knowledge Retrieval", 2)
    doc.add_paragraph(
        "A curated list of authoritative knowledge chunks is stored in rag_knowledge.py. Retrieval excludes unrelated queries "
        "and combines exact-keyword matches, category/keyword boosts, and normalized token overlap. Retrieved chunk IDs are "
        "returned as citations."
    )
    add_heading(doc, "11.3 Prompt Construction", 2)
    doc.add_paragraph(
        "The system prompt defines role, organization voice, crisis boundaries, and retrieved knowledge. For unrelated queries "
        "the provider can receive a model request; grounded topics and crisis terms use deterministic fallback responses "
        "instead of a provider call."
    )
    add_heading(doc, "11.4 Safety Boundaries", 2)
    add_bullets(doc, [
        "The assistant is an informational and supportive interface.",
        "It must not diagnose or present itself as a licensed professional.",
        "Crisis language should receive empathy, helpline information, and counseling navigation.",
        "The UI must not promise absolute privacy or clinical confidentiality.",
        "Provider failures must not become fabricated success responses.",
    ])
    add_heading(doc, "11.5 MentorMatch RAG", 2)
    doc.add_paragraph(
        "MentorMatch contains Gemini-ready text, embedding, retrieval, and explanation interfaces. GEMINI_API_KEY is optional "
        "and missing-key behavior is explicit. ChromaDB synchronization is attempted when available; deterministic local "
        "fallback vectors and database ranking keep the workflow testable when credentials or vector dependencies are unavailable."
    )

    add_heading(doc, "12. Security and Privacy", 1)
    add_bullets(doc, [
        "API keys are configured through backend environment variables and never placed in React code.",
        "Sanitization and route-level validation are used for public forms.",
        "CORS is restricted by configured origins.",
        "Admin routes use JWT bearer tokens and verify active administrator records.",
        "Password values use Werkzeug password hashing.",
        "Provider logs avoid raw personal-message markers and secrets.",
        "The database stores personal and counseling fields locally; no claim of encryption-at-rest or absolute anonymity is made.",
        "Production deployment requires strong secrets, HTTPS, restricted CORS, and hardened database/backup controls.",
    ])

    add_heading(doc, "13. Testing", 1)
    add_table(doc, ["Level", "Coverage", "Verification"],
              [
                  ["Unit/API", "Health, contacts, volunteers, counseling, donation, newsletter, public data", "8 test methods in test_api.py"],
                  ["AI/RAG", "Retrieval, tools, crisis routing, provider errors, payloads, community flows", "14 test methods in test_ai_community.py"],
                  ["MentorMatch", "Different student profiles and top-five recommendation API", "2 test methods in test_mentor_recommendations.py"],
                  ["Frontend", "Vite production compilation", "Passed on 23 November 2026"],
                  ["Lint", "Oxlint static analysis", "Completed with existing warnings and no failures"],
                  ["Live API", "Mentor listing and recommendation ranking", "5 mentors retrieved; software profile ranked mentors 65.1, 50.9, 35.2, 18.2, 13.4"],
              ])
    doc.add_paragraph("Verified test result: Ran 24 tests in 5.239 seconds; OK.")

    add_heading(doc, "14. Limitations and Future Scope", 1)
    add_heading(doc, "14.1 Current Limitations", 2)
    add_bullets(doc, [
        "The primary AI provider is OpenRouter/openrouter/free; Gemini is not verified as the active main-assistant provider.",
        "Gemini MentorMatch endpoints require an API key.",
        "ChromaDB is optional and may not be available in a Python environment.",
        "Counseling, helpline, and emergency claims require operational and clinical verification.",
        "The SQLite prototype is not a production scalability or disaster-recovery design.",
        "No external Supabase integration is implemented.",
        "The admin UI uses role data but should receive a formal permission matrix and security audit.",
    ])
    add_heading(doc, "14.2 Future Enhancements", 2)
    add_bullets(doc, [
        "Verified counselor scheduling and follow-up integration.",
        "Formal partnership with authorized crisis-support organizations.",
        "Expanded and versioned RAG knowledge sources.",
        "Production vector database and embedding pipeline.",
        "PostgreSQL migration and role-based permission auditing.",
        "Accessibility and privacy impact assessment.",
        "Formal automated frontend integration testing.",
    ])

    add_heading(doc, "15. Conclusion", 1)
    doc.add_paragraph(
        "Karunam demonstrates a practical student-focused support ecosystem: a public React interface, Flask APIs, persistent "
        "SQLite data, grounded RAG, crisis escalation pathways, community workflows, protected administration, and an "
        "additional MentorMatch prototype. The implementation should be presented honestly as a software prototype requiring "
        "production infrastructure, service verification, and clinical/operational governance before real-world deployment."
    )

    path = OUT / "Karunam_Updated_SRS.docx"
    doc.save(path)
    return path


def make_diagram(path, kind):
    from PIL import Image, ImageDraw, ImageFont
    W, H = 1600, 600
    image = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(image)
    try:
        font = ImageFont.truetype("arial.ttf", 32)
        small = ImageFont.truetype("arial.ttf", 24)
    except Exception:
        font = ImageFont.load_default()
        small = font

    def box(x, y, w, h, text, fill="#EEF2FF", outline="#4F46E5"):
        d.rounded_rectangle((x, y, x+w, y+h), radius=18, fill=fill, outline=outline, width=4)
        bbox = d.textbbox((0, 0), text, font=small)
        d.text((x+(w-(bbox[2]-bbox[0]))/2, y+(h-(bbox[3]-bbox[1]))/2-5), text, fill="#14213D", font=small)

    if kind == "architecture":
        box(40, 230, 220, 120, "Student / Visitor")
        box(330, 230, 220, 120, "React + Vite\nFrontend", "#F7F8FC")
        box(620, 230, 220, 120, "Flask REST\nAPI")
        box(930, 80, 250, 110, "OpenRouter\nMain Assistant", "#FFF1F2")
        box(930, 245, 250, 110, "Curated RAG\nKnowledge", "#ECFDF5")
        box(930, 410, 250, 110, "SQLite / SQLAlchemy\nDatabase", "#EFF6FF")
        box(1280, 180, 260, 110, "Optional Gemini\nMentorMatch", "#FEF3C7")
        box(1280, 350, 260, 110, "Razorpay / SMTP", "#F1F5F9")
        for x1, y1, x2, y2 in [(260,290,330,290),(550,290,620,290),(840,290,930,135),(840,290,930,300),(840,290,930,465),(1150,135,1280,235),(1150,465,1280,405)]:
            d.line((x1,y1,x2,y2), fill="#64748B", width=5)
            d.polygon([(x2,y2),(x2-14,y2-10),(x2-14,y2+10)], fill="#64748B")
    elif kind == "ai_dataflow":
        labels = [("Student Request",""),("React Validation",""),("Flask API",""),("RAG / Knowledge",""),("OpenRouter or\nGrounded Fallback",""),("Validated Response","")]
        x = 35
        for i,(text,_) in enumerate(labels):
            box(x, 220, 210, 120, text)
            if i < len(labels)-1:
                d.line((x+210,280,x+250,280),fill="#64748B",width=5)
                d.polygon([(x+250,280),(x+236,270),(x+236,290)],fill="#64748B")
            x += 252
    elif kind == "usecase":
        d.rounded_rectangle((300,40,1300,560),radius=24,fill="#FAFAFC",outline="#CBD5E1",width=4)
        box(50,210,180,100,"Visitor")
        box(50,380,180,100,"Administrator")
        box(1370,210,180,100,"Student")
        for i,(text,y) in enumerate([("Access platform",90),("Ask AI",170),("Book counseling",250),("Explore resources",330),("Volunteer",410),("Find mentor",490)]):
            box(470,y,300,70,text)
        box(870,90,290,70,"Manage records")
        box(870,170,290,70,"Manage mentor profiles")
    elif kind == "er":
        entities = [("CommunityMember",(50,80)),("AIChatSession",(390,80)),("AIChatMessage",(730,80)),("AIEnquiry",(1070,80)),
                    ("StudentProfile",(50,330)),("MentorshipFeedback",(390,330)),("Mentor",(730,330)),("CounselingBooking",(1070,330))]
        for text,(x,y) in entities:
            box(x,y,260,100,text,"#EEF2FF")
        d.line((310,130,390,130),fill="#64748B",width=5)
        d.line((650,130,730,130),fill="#64748B",width=5)
        d.line((310,380,390,380),fill="#64748B",width=5)
        d.line((650,380,730,380),fill="#64748B",width=5)
        d.line((990,380,1070,380),fill="#64748B",width=5)
        d.line((520,180,520,330),fill="#64748B",width=5)
    image.save(path)


def ppt_add_textbox(slide, x, y, w, h, text, size=20, color=NAVY, bold=False, align=PP_ALIGN.LEFT):
    shape = slide.shapes.add_textbox(PInches(x), PInches(y), PInches(w), PInches(h))
    tf = shape.text_frame
    tf.clear()
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.alignment = align
    r = p.add_run()
    r.text = text
    r.font.name = "Aptos"
    r.font.size = PPt(size)
    r.font.bold = bold
    r.font.color.rgb = PRGB.from_string(color)
    return shape


def ppt_header(slide, number, title):
    slide.background.fill.solid()
    slide.background.fill.fore_color.rgb = PRGB.from_string(OFFWHITE)
    ppt_add_textbox(slide, 0.6, 0.35, 5.5, 0.25, "KARUNAM  /  PROJECT OVERVIEW", 9, INDIGO, True)
    ppt_add_textbox(slide, 11.7, 0.35, 0.8, 0.25, f"{number:02d} / 06", 9, SLATE, True, PP_ALIGN.RIGHT)
    ppt_add_textbox(slide, 0.6, 0.75, 11.8, 0.7, title, 28, NAVY, True)


def ppt_footer(slide):
    ppt_add_textbox(slide, 0.6, 7.15, 12.0, 0.18, "KARUNAM  •  STUDENT SUPPORT PLATFORM", 8, SLATE, True)


def ppt_box(slide, x, y, w, h, title, body, fill="FFFFFF", accent=INDIGO):
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, PInches(x), PInches(y), PInches(w), PInches(h))
    shape.fill.solid()
    shape.fill.fore_color.rgb = PRGB.from_string(fill)
    shape.line.color.rgb = PRGB.from_string(LIGHT)
    ppt_add_textbox(slide, x+0.25, y+0.22, w-0.5, 0.32, title.upper(), 9, accent, True)
    ppt_add_textbox(slide, x+0.25, y+0.58, w-0.5, h-0.7, body, 14, SLATE, False)


def create_ppt():
    prs = Presentation()
    prs.slide_width = PInches(13.333)
    prs.slide_height = PInches(7.5)
    blank = prs.slide_layouts[6]

    # Slide 1
    slide = prs.slides.add_slide(blank)
    ppt_header(slide, 1, "Timely youth support is hard to access")
    ppt_add_textbox(slide, 0.6, 1.55, 5.4, 1.2,
                    "Students face pressure—but the route to appropriate support is often unclear.",
                    22, NAVY, True)
    ppt_box(slide, 0.6, 3.15, 3.35, 2.25, "Fragmented access",
            "• Academic pressure\n• Stigma and uncertainty\n• Multiple disconnected services", "FFFFFF", ROSE)
    ppt_box(slide, 4.25, 3.15, 3.35, 2.25, "The access gap",
            "Needing help should not require knowing every organization, service, or escalation path.", "FFFFFF", INDIGO)
    ppt_box(slide, 7.9, 3.15, 4.75, 2.25, "One clear route",
            "UNDERSTAND  →  ASK  →  REQUEST SUPPORT\n\nA central platform reduces uncertainty.", "EEF2FF", TEAL)
    ppt_footer(slide)

    # Slide 2
    slide = prs.slides.add_slide(blank)
    ppt_header(slide, 2, "One student-focused ecosystem")
    ppt_add_textbox(slide, 0.6, 1.45, 12.0, 0.55,
                    "Karunam centralizes guidance, support pathways, and community engagement.",
                    16, SLATE, False)
    features = [
        ("AI assistance", "Informational support grounded in retrieved Karunam knowledge."),
        ("Counseling", "Booking, urgent marking, helplines, and breathing guidance."),
        ("Community", "Volunteers, members, events, and follow-up records."),
        ("Information", "Programs, campaigns, impact, FAQ, locations, and 80G receipts."),
        ("Administration", "JWT-protected staff dashboard for operational records."),
    ]
    x = 0.6
    for i, (title, body) in enumerate(features):
        ppt_box(slide, x, 2.35, 2.35, 2.85, f"{i+1:02d}  {title}", body, "FFFFFF", INDIGO)
        x += 2.43
    ppt_add_textbox(slide, 0.6, 5.65, 12.0, 0.75,
                    "Scope retained: the core problem remains timely, confidential, student-facing support access.",
                    14, NAVY, True)
    ppt_footer(slide)

    # Slide 3
    slide = prs.slides.add_slide(blank)
    ppt_header(slide, 3, "System architecture")
    slide.shapes.add_picture(str(DIAGRAMS / "architecture.png"), PInches(0.6), PInches(1.5), width=PInches(12.1), height=PInches(4.55))
    ppt_add_textbox(slide, 0.6, 6.25, 12.0, 0.55,
                    "Modular Flask blueprints • SQLAlchemy persistence • provider abstraction • explicit error handling",
                    12, NAVY, True, PP_ALIGN.CENTER)
    ppt_footer(slide)

    # Slide 4
    slide = prs.slides.add_slide(blank)
    ppt_header(slide, 4, "Implementation and verified results")
    screenshots = [
        (FILES/"homepage.png", 0.6, 1.55, 3.85),
        (FILES/"counseling.png", 4.75, 1.55, 3.85),
        (FILES/"ai-assistant.png", 8.9, 1.55, 3.85),
    ]
    labels = ["Homepage & navigation", "Counseling support", "AI assistant"]
    for (path, x, y, w), label in zip(screenshots, labels):
        if path.exists():
            slide.shapes.add_picture(str(path), PInches(x), PInches(y), width=PInches(w), height=PInches(3.3))
        ppt_add_textbox(slide, x, 4.95, w, 0.28, label, 10, NAVY, True, PP_ALIGN.CENTER)
    ppt_box(slide, 0.6, 5.55, 3.85, 1.15, "Tests", "24 backend tests passed", "EEF2FF", INDIGO)
    ppt_box(slide, 4.75, 5.55, 3.85, 1.15, "Build", "Vite production build passed", "ECFDF5", TEAL)
    ppt_box(slide, 8.9, 5.55, 3.85, 1.15, "Lint", "Completed; existing warnings, no failures", "FFF7ED", ROSE)
    ppt_footer(slide)

    # Slide 5
    slide = prs.slides.add_slide(blank)
    ppt_header(slide, 5, "Engineering quality and future work")
    ppt_box(slide, 0.6, 1.65, 5.85, 4.7, "Verified quality",
            "24 automated backend tests\n\nReact production build passed\n\nLint completed without failures\n\nCrisis fallback and provider-error tests\n\nResponsive interface and validation states",
            "FFFFFF", INDIGO)
    ppt_box(slide, 6.75, 1.65, 5.85, 4.7, "Next engineering priorities",
            "Verified counselor scheduling\n\nExpanded RAG knowledge sources\n\nProduction vector database\n\nPostgreSQL migration\n\nFormal privacy, security, and accessibility audits",
            "FFFFFF", TEAL)
    ppt_footer(slide)

    # Slide 6
    slide = prs.slides.add_slide(blank)
    ppt_header(slide, 6, "Team contribution and work distribution")
    members = [
        ("ADITYA RAJ", "Team Lead", "50%", "Architecture, backend, database, AI/RAG, integration, documentation"),
        ("AVNEESH", "Team Member", "30%", "Major frontend share, UI/UX, responsive implementation, integration"),
        ("SRIJAN", "Team Member", "20%", "Shared frontend development, UI components, testing and fixes"),
    ]
    x = 0.6
    for name, role, share, body in members:
        ppt_box(slide, x, 1.75, 3.85, 4.55, f"{name}\n{role}  •  {share}", body, "FFFFFF", INDIGO)
        x += 4.1
    ppt_add_textbox(slide, 0.6, 6.55, 12.0, 0.35,
                    "Conclusion: Karunam provides a practical route from needing help to finding suitable support.",
                    13, NAVY, True, PP_ALIGN.CENTER)
    ppt_footer(slide)

    path = OUT / "Karunam_Updated_SE_Presentation.pptx"
    prs.save(path)
    return path


if __name__ == "__main__":
    for kind in ("architecture", "ai_dataflow", "usecase", "er"):
        make_diagram(DIAGRAMS / f"{kind}.png", kind)
    srs_path = create_srs()
    ppt_path = create_ppt()
    print(srs_path)
    print(ppt_path)

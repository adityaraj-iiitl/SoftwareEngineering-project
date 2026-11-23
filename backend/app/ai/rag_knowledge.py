"""
RAG Knowledge Base & Retrieval Engine for Karunam AI
Stores verified, authoritative facts about Karunam Welfare Foundation.
Enforces grounded answers with accurate citations to prevent hallucinations.
"""

import re
import math
from collections import Counter

# Curated, authoritative knowledge chunks with unique chunk_id, title, category, and text
KARUNAM_KNOWLEDGE_BASE = [
    {
        "id": "org_identity",
        "title": "Organization Identity, Founders & Governance",
        "category": "Governance & History",
        "keywords": ["founder", "alumni", "iit bhu", "mnnit", "established", "trust", "identity", "who started", "who founded"],
        "content": (
            "Karunam Welfare Foundation (करुणाम् वेलफेयर फाउंडेशन) was established in 2024 by passionate alumni "
            "of IIT BHU (Varanasi) and MNNIT Allahabad. Witnessing severe youth distress, depression, and suicides "
            "alongside acute poverty and malnutrition in northern India, the founders united to engineer lasting social impact. "
            "The foundation operates under the motto 'Compassion in Action' (Bringing smiles and spreading hopes). "
            "Governance is strictly non-profit; the founders take ₹0 in salary, ensuring institutional transparency and accountability."
        )
    },
    {
        "id": "tax_80g_donations",
        "title": "80G Tax Exemption, Registration & Receipts",
        "category": "Donations & Legal",
        "keywords": ["80g", "tax", "exemption", "deduction", "receipt", "12a", "income tax", "save tax", "certificate"],
        "content": (
            "Karunam Welfare Foundation is registered under Section 80G and 12A of the Indian Income Tax Act. "
            "All eligible donations by Indian taxpayers qualify for a 50% tax deduction on the donated amount. "
            "Immediately upon donation, donors receive an official digital 80G Tax Exemption Certificate with an authentic "
            "receipt number (e.g., KWF-80G-2026-XXXX) containing the donor's PAN number and timestamp. Receipts can be verified "
            "online anytime at /api/donations/verify/<receipt_no>. Over 88% of every rupee donated is directly deployed into "
            "ground programs (food, blankets, counseling, education), while administrative overhead is capped under 12%."
        )
    },
    {
        "id": "bank_and_payment_methods",
        "title": "Donation Channels: UPI, Bank Wire & Razorpay",
        "category": "Donations & Payment",
        "keywords": ["upi", "bank", "account", "ifsc", "razorpay", "donate", "pay", "google pay", "phonepe", "qr code"],
        "content": (
            "Donations can be made securely through multiple channels: "
            "1. Registered UPI ID: kwf964@sbi (supports Google Pay, PhonePe, Paytm, BHIM). "
            "2. Direct Razorpay Gateway: https://rzp.io/rzp/KWF-Donate (supports Debit/Credit Cards, Netbanking, UPI, Wallets). "
            "3. State Bank of India Wire: "
            "Account Name: Karunam Welfare Foundation, "
            "Account Number: 428910023456, "
            "IFSC Code: SBIN0001234, "
            "Branch: Bithoor Branch, Kanpur, "
            "Account Type: Current Account."
        )
    },
    {
        "id": "hq_and_contact",
        "title": "Headquarters Address, Helpline & Timings",
        "category": "Contact & Locations",
        "keywords": ["address", "office", "headquarters", "phone", "email", "bithoor", "kanpur", "timings", "hours", "contact"],
        "content": (
            "Karunam Welfare Foundation Headquarters is located at: "
            "A No-403P No-49 B-50, Dallapurwa Hindupur, Bithoor, Kanpur, Uttar Pradesh 209217, India. "
            "Contact Phone: +91 76077 70942. "
            "General Email: contact@karunamfoundation.org. "
            "Support Email: support@karunamfoundation.org. "
            "Office Operating Hours: Monday through Saturday, 9:00 AM – 6:30 PM IST. "
            "24/7 Youth Distress & Emotional Helpline: +91 76077 70942."
        )
    },
    {
        "id": "four_quotients_overview",
        "title": "The 4 Quotients Holistic Framework",
        "category": "Philosophy & Impact",
        "keywords": ["four quotients", "quotients", "pq", "iq", "eq", "sq", "framework", "pillars"],
        "content": (
            "Karunam's interventions are structured around the 4 Quotients of human well-being: "
            "1. Physical Quotient (PQ): Nourishment, health, and winter protection. "
            "2. Intelligence Quotient (IQ): Value education and vocational livelihood training. "
            "3. Emotional Quotient (EQ): Mental wellness, suicide prevention, and free confidential counseling. "
            "4. Spiritual Quotient (SQ): Moral grounding, human values, mindfulness, and inner resilience."
        )
    },
    {
        "id": "pq_annakshetra_and_winter",
        "title": "Physical Quotient (PQ): Annakshetra & Winter Relief",
        "category": "Physical Quotient",
        "keywords": ["annakshetra", "food", "feed poor", "hunger", "meals", "blanket", "winter", "sheet rahat", "women", "artisan"],
        "content": (
            "Physical Quotient (PQ) focuses on ending hunger and physical deprivation: "
            "- Feed Poor / Daily Annakshetra: Provides fresh, wholesome, hygienic hot meals daily to homeless people, "
            "hospital attendees, and destitute families. Over 65,000+ meals have been served across Kanpur and Varanasi. "
            "- Cloth Aid & Winter Relief (Sheet-Rahat): Distributes heavy woolen blankets, thermal wear, and sweaters to pavement "
            "dwellers battling sub-zero northern winter cold. Over 8,800+ blankets distributed. "
            "- Women Economic Upliftment: Skill centers in Bithoor training over 2,100+ rural women in sewing, handloom, and artisan crafts, "
            "enabling monthly earnings of ₹8,000+."
        )
    },
    {
        "id": "iq_education_and_skills",
        "title": "Intelligence Quotient (IQ): Education & Job Skills",
        "category": "Intelligence Quotient",
        "keywords": ["education", "school", "children", "study kits", "tuition", "computer", "skills", "coding", "vocational"],
        "content": (
            "Intelligence Quotient (IQ) bridges educational divides for marginalized youth: "
            "- Empowering Education Centers: Free after-school coaching in STEM, English, and digital literacy. "
            "Over 12,500+ underprivileged children supported with books, uniforms, and study kits. "
            "- Skill Training Centres: Equipping semi-urban and rural youth with computer hardware, coding fundamentals, "
            "and vocational competencies. Over 1,450+ students placed in organized sector employment."
        )
    },
    {
        "id": "eq_mental_health_counseling",
        "title": "Emotional Quotient (EQ): Suicide Prevention & Free Counseling",
        "category": "Emotional Quotient",
        "keywords": ["counseling", "mental health", "depression", "anxiety", "suicide", "stress", "helpline", "therapy", "psychologist"],
        "content": (
            "Emotional Quotient (EQ) addresses the urgent youth mental wellness crisis: "
            "- 24/7 Youth Emergency Support Line: +91 76077 70942. "
            "- Free Professional Therapy & Counseling: Over 4,200+ free, strictly confidential 1-on-1 sessions conducted "
            "by certified clinical psychologists and trained counselors. Sessions are conducted via tele-helpline, video call, "
            "or in-person. "
            "- Campus Suicide Prevention Pods: Awareness drives across colleges and coaching hubs in Kanpur, Varanasi, and Prayagraj "
            "tackling academic stress, parental expectations, and anxiety without stigma."
        )
    },
    {
        "id": "sq_mindfulness_and_values",
        "title": "Spiritual Quotient (SQ): Values & Mindfulness",
        "category": "Spiritual Quotient",
        "keywords": ["spiritual", "meditation", "mindfulness", "values", "character", "retreat", "peace"],
        "content": (
            "Spiritual Quotient (SQ) nurtures character, empathy, and inner stability: "
            "- Value-Based Education: Workshops teaching universal human values—truthfulness, selfless service, compassion, "
            "and civic duty—to over 5,000+ school and university students. "
            "- Mindfulness & Meditation Retreats: Breathwork, yoga, and reflective retreats in serene campuses helping youth "
            "overcome modern digital distraction, addictions, and emotional turbulence."
        )
    },
    {
        "id": "active_campaigns",
        "title": "Current Active Crowdfunding Campaigns",
        "category": "Campaigns",
        "keywords": ["campaign", "annakshetra campaign", "winter warmth", "youth mental health campaign", "target", "raised"],
        "content": (
            "Active Karunam fundraising campaigns: "
            "1. Daily Annakshetra (Slug: annakshetra): Target ₹5,00,000; Raised ₹4,18,500 from 642 donors. ₹500 feeds 10 people. "
            "2. Mission Sheet-Rahat Winter Blankets 2026 (Slug: winter-warmth): Target ₹3,50,000; Raised ₹2,89,400 from 418 donors. "
            "₹1,200 provides 3 heavy blankets and winter sets. "
            "3. Youth Suicide Prevention & Free Therapy Clinic (Slug: youth-mental-health): Target ₹4,00,000; Raised ₹3,12,000 from 389 donors. "
            "₹2,500 funds 5 full therapy sessions for students."
        )
    },
    {
        "id": "project_locations",
        "title": "Project Locations & Regional Outreach Chapters",
        "category": "Locations",
        "keywords": ["locations", "chapters", "bithoor", "kanpur", "varanasi", "kashi", "prayagraj", "allahabad", "bundelkhand", "unnao"],
        "content": (
            "Karunam operates four primary hubs: "
            "1. Bithoor & Kanpur Nagar: Central Headquarters, Annakshetra community kitchen, Women Artisan Training Lab, and Helpline. "
            "2. Varanasi (Kashi): IIT BHU Alumni Chapter conducting night hunger relief drives across ghats and student campus mental wellness camps. "
            "3. Prayagraj (Allahabad): MNNIT Alumni Chapter running competitive exam stress clinics, coding labs, and blanket drives. "
            "4. Rural Bundelkhand & Unnao: Mobile nutrition vans, seasonal cloth relief, and farmer family support."
        )
    },
    {
        "id": "volunteering_guide",
        "title": "Volunteering Programs & Application Steps",
        "category": "Get Involved",
        "keywords": ["volunteer", "join", "apply", "how to volunteer", "internship", "college volunteer", "community"],
        "content": (
            "Over 950+ student and professional volunteers power Karunam. Anyone can volunteer! "
            "Available areas include: "
            "1. Daily Meal & Annakshetra food distribution (Kanpur & Varanasi). "
            "2. Free Evening Tutoring & Digital Literacy classes. "
            "3. Peer Support & Mental Health Awareness Pods. "
            "4. Virtual volunteering in graphic design, website development, content writing, and fundraising. "
            "To apply: Navigate to the 'Get Involved' page, submit the volunteer form with your city and preferred interest area, "
            "or register directly via Karunam AI. Volunteer coordinators follow up within 48 hours."
        )
    },
    {
        "id": "counseling_booking_steps",
        "title": "Confidential Counseling Booking & Crisis Support",
        "category": "Counseling",
        "keywords": ["book counseling", "how to book therapy", "session", "confidential", "urgent helpline"],
        "content": (
            "How to book a confidential counseling session: "
            "1. Click the 'Free Counseling' pill in the navigation bar or the floating heart button. "
            "2. Provide your name, contact phone/email, age group, preferred session mode (voice call, video, or in-person), "
            "and a brief summary of your concern. "
            "3. If in urgent emotional distress, select 'Yes - Urgent Help Needed'. Urgent cases are prioritized within 2 hours. "
            "All sessions are 100% free and strictly confidential. For immediate crisis intervention, call +91 76077 70942."
        )
    },
    {
        "id": "website_navigation_guide",
        "title": "Website Navigation & Direct Links",
        "category": "Navigation",
        "keywords": ["navigate", "where is", "page", "website", "find", "tabs", "how to donate", "contact page"],
        "content": (
            "Website structure and page navigation: "
            "- Home Page ('home'): Hero story, impact metrics, 4 Quotients overview, active campaigns, 80G tax calculator, FAQ list. "
            "- About Us Page ('about'): Has sub-tabs: Story ('story'), Vision & Mission ('vision'), Founders & Identity ('identity'), "
            "80G Transparency & Audit ('transparency'), and Project Locations ('locations'). "
            "- Our Activities Page ('activities'): Explore initiatives categorized under Physical, Intelligence, Emotional, and Spiritual Quotients. "
            "- Get Involved Page ('get-involved'): Volunteer opportunities, CSR corporate partnerships, and campus ambassadors. "
            "- Contact Page ('contact'): 24/7 hotline details, contact enquiry form, project hub addresses, and WhatsApp link."
        )
    }
]

_STOP_WORDS = {
    'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'can', 'could',
    'do', 'does', 'for', 'from', 'how', 'i', 'in', 'is', 'it', 'of', 'on',
    'or', 'the', 'this', 'to', 'was', 'what', 'when', 'where', 'which', 'who',
    'why', 'with', 'would', 'explain', 'difference'
}


def _tokenize(text):
    """Tokenize text while excluding common words that produce noisy matches."""
    return [
        token for token in re.findall(r'\b[a-z0-9]{2,}\b', text.lower())
        if token not in _STOP_WORDS
    ]

def retrieve_relevant_knowledge(query, top_k=3):
    """
    Retrieves the most authoritative Karunam knowledge chunks using a hybrid
    scoring mechanism combining keyword exact matches, category boosts, and TF-IDF overlap.
    Returns list of dicts with chunk content, title, category, and relevance score.
    """
    if not query:
        return []

    q_tokens = _tokenize(query)
    q_counter = Counter(q_tokens)
    
    scored_chunks = []
    
    for chunk in KARUNAM_KNOWLEDGE_BASE:
        text_tokens = _tokenize(chunk['title'] + " " + chunk['content'])
        doc_counter = Counter(text_tokens)
        
        # 1. Keyword direct match score
        keyword_hits = 0
        for kw in chunk.get('keywords', []):
            if kw in query.lower():
                keyword_hits += 3.0
            else:
                kw_words = kw.split()
                if all(w in q_tokens for w in kw_words):
                    keyword_hits += 2.0
        
        # 2. Token overlap score (cosine similarity-like)
        shared_tokens = set(q_tokens).intersection(set(text_tokens))
        overlap_score = sum(q_counter[t] * doc_counter[t] for t in shared_tokens)
        
        doc_len = max(len(text_tokens), 1)
        normalized_overlap = overlap_score / math.sqrt(doc_len + 10)
        
        total_score = (keyword_hits * 2.5) + normalized_overlap
        
        if total_score >= 1.0:
            scored_chunks.append({
                'id': chunk['id'],
                'title': chunk['title'],
                'category': chunk['category'],
                'content': chunk['content'],
                'score': round(total_score, 3)
            })

    scored_chunks.sort(key=lambda x: x['score'], reverse=True)
    
    # Do not attach arbitrary knowledge when the query has no meaningful match.
    if not scored_chunks:
        return []
        
    return scored_chunks[:top_k]

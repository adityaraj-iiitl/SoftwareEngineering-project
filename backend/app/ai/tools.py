"""
Approved Function Calling Tools for Karunam AI
These tools provide structured, controlled interactions with the Karunam backend.
The AI is strictly restricted to these approved operations and cannot execute arbitrary SQL.
"""

import json
import uuid
from datetime import datetime, timezone
from app.extensions import db
from app.models.models import (
    Campaign,
    ImpactMetric,
    CommunityMember,
    AIEnquiry,
    CommunityEvent,
    VolunteerApplication,
    DonationReceipt,
    CounselingBooking,
    NewsletterSubscriber,
    AssistanceRequest,
    AssistanceStatusHistory
)
from app.ai.rag_knowledge import KARUNAM_KNOWLEDGE_BASE, retrieve_relevant_knowledge

# Approved function declarations adhering to standard tool schemas
TOOL_DEFINITIONS = [
    {
        "type": "function",
        "function": {
            "name": "get_foundation_info",
            "description": "Fetch verified factual information about Karunam Welfare Foundation (founders, 80G tax exemption, address, bank accounts, UPI, hotline, mission).",
            "parameters": {
                "type": "object",
                "properties": {
                    "topic": {
                        "type": "string",
                        "description": "The topic to query (e.g. 'founders', '80g_tax', 'bank_details', 'helpline', 'bithoor_hq', 'quotients')"
                    }
                },
                "required": ["topic"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "search_initiatives",
            "description": "Search initiatives across the 4 Quotients: Physical (PQ), Intelligence (IQ), Emotional (EQ), or Spiritual (SQ).",
            "parameters": {
                "type": "object",
                "properties": {
                    "quotient": {
                        "type": "string",
                        "enum": ["all", "physical", "intelligence", "emotional", "spiritual"],
                        "description": "The specific quotient pillar or 'all'"
                    },
                    "keyword": {
                        "type": "string",
                        "description": "Search keyword (e.g. 'meals', 'blanket', 'counseling', 'school', 'women', 'anxiety')"
                    }
                }
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "get_active_campaigns",
            "description": "Retrieve live fundraising campaigns with funding targets, raised amounts, donor counts, and impact descriptions.",
            "parameters": {
                "type": "object",
                "properties": {}
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "calculate_80g_tax_benefit",
            "description": "Calculate estimated Section 80G tax savings and net cost of donation under Indian Income Tax Act.",
            "parameters": {
                "type": "object",
                "properties": {
                    "donation_amount": {
                        "type": "number",
                        "description": "Donation amount in INR (₹)"
                    },
                    "tax_bracket_percentage": {
                        "type": "number",
                        "description": "Tax slab percentage (default 30% if unknown, e.g. 10, 20, 30)"
                    }
                },
                "required": ["donation_amount"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "submit_community_enquiry",
            "description": "Register and categorize a community enquiry or assistance request into the database for admin review.",
            "parameters": {
                "type": "object",
                "properties": {
                    "name": {"type": "string", "description": "Full name of the enquirer"},
                    "email": {"type": "string", "description": "Email address"},
                    "phone": {"type": "string", "description": "Phone number (optional)"},
                    "category": {
                        "type": "string",
                        "enum": ["Donation & 80G", "Mental Health Support", "Volunteering", "CSR & Institutional", "General"],
                        "description": "Categorized topic of enquiry"
                    },
                    "message": {"type": "string", "description": "The core message or question"},
                    "urgency": {
                        "type": "string",
                        "enum": ["standard", "high", "crisis"],
                        "description": "Urgency level"
                    }
                },
                "required": ["name", "email", "category", "message"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "create_assistance_request",
            "description": "Create a beneficiary assistance request only after the user explicitly confirms and provides all required details.",
            "parameters": {
                "type": "object",
                "properties": {
                    "name": {"type": "string"},
                    "email": {"type": "string"},
                    "phone": {"type": "string"},
                    "category": {
                        "type": "string",
                        "enum": ["Food assistance", "Education assistance", "Healthcare assistance", "Financial assistance", "Emergency assistance", "Employment assistance", "Shelter assistance", "Other social welfare"]
                    },
                    "description": {"type": "string"},
                    "city": {"type": "string"},
                    "area": {"type": "string"},
                    "urgency": {"type": "string", "enum": ["standard", "high", "crisis"]},
                    "confirmation": {"type": "boolean", "description": "True only after the beneficiary explicitly confirms request creation"}
                },
                "required": ["name", "category", "description", "confirmation"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "get_volunteer_opportunities",
            "description": "Get current open volunteering opportunities filtered by area of interest or city.",
            "parameters": {
                "type": "object",
                "properties": {
                    "interest_area": {
                        "type": "string",
                        "description": "E.g. 'Hunger relief', 'Teaching / Education', 'Mental health', 'Digital & Social media'"
                    },
                    "city": {
                        "type": "string",
                        "description": "City filter, e.g. 'Kanpur', 'Varanasi', 'Prayagraj', or 'Remote'"
                    }
                }
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "get_personalized_recommendations",
            "description": "Generate tailored recommendations for initiatives, events, and volunteering based on member profile and interests.",
            "parameters": {
                "type": "object",
                "properties": {
                    "interests": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "List of user interests"
                    },
                    "city": {
                        "type": "string",
                        "description": "Member location"
                    }
                }
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "lookup_member_profile",
            "description": "Recognize a returning member by email to retrieve their participation history, preferences, and verified status.",
            "parameters": {
                "type": "object",
                "properties": {
                    "email": {
                        "type": "string",
                        "description": "Email address of the member"
                    }
                },
                "required": ["email"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "update_member_preferences",
            "description": "Update communication preferences (newsletter, event reminders) or interests for a member.",
            "parameters": {
                "type": "object",
                "properties": {
                    "email": {"type": "string", "description": "Member email"},
                    "newsletter_opt_in": {"type": "boolean", "description": "Opt-in to newsletter"},
                    "event_alerts_opt_in": {"type": "boolean", "description": "Opt-in to event alerts"},
                    "interests": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "Updated list of interests"
                    }
                },
                "required": ["email"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "navigate_website",
            "description": "Direct the user to a specific section or modal on the Karunam website.",
            "parameters": {
                "type": "object",
                "properties": {
                    "target_page": {
                        "type": "string",
                        "enum": ["home", "about", "activities", "get-involved", "contact", "donate_modal", "counseling_modal"],
                        "description": "Destination page or modal"
                    },
                    "sub_tab": {
                        "type": "string",
                        "description": "Optional sub-tab for about page: 'story', 'vision', 'identity', 'transparency', 'locations'"
                    },
                    "reason": {
                        "type": "string",
                        "description": "Helpful message explaining the navigation target"
                    }
                },
                "required": ["target_page"]
            }
        }
    }
]


# ============================================================================
# Tool Implementations
# ============================================================================

def fn_get_foundation_info(topic="general", **kwargs):
    matched_chunks = retrieve_relevant_knowledge(topic, top_k=2)
    return {
        "success": True,
        "topic": topic,
        "facts": [c["content"] for c in matched_chunks],
        "citations": [{"id": c["id"], "title": c["title"]} for c in matched_chunks]
    }


def fn_search_initiatives(quotient="all", keyword="", **kwargs):
    results = []
    # Search in knowledge base
    query = f"{quotient} {keyword}".strip()
    chunks = retrieve_relevant_knowledge(query, top_k=3)
    
    initiatives = [
        {"title": "Daily Annakshetra", "quotient": "Physical Quotient (PQ)", "impact": "65,000+ hot meals served in Kanpur & Varanasi"},
        {"title": "Sheet-Rahat Winter Warmth", "quotient": "Physical Quotient (PQ)", "impact": "8,800+ woolen blankets & warm sets distributed"},
        {"title": "Women Artisan Skill Labs", "quotient": "Physical Quotient (PQ)", "impact": "2,100+ rural women generating self-sufficient income"},
        {"title": "Empowering Education Centers", "quotient": "Intelligence Quotient (IQ)", "impact": "12,500+ children supported with free STEM & kits"},
        {"title": "Vocational Computer & Job Labs", "quotient": "Intelligence Quotient (IQ)", "impact": "1,450+ youth trained and placed"},
        {"title": "Free Youth Mental Health Support", "quotient": "Emotional Quotient (EQ)", "impact": "4,200+ guided therapy sessions, 24/7 hotline"},
        {"title": "Value Education & Character Building", "quotient": "Spiritual Quotient (SQ)", "impact": "5,000+ students attended character workshops"},
        {"title": "Mindfulness & Meditation Retreats", "quotient": "Spiritual Quotient (SQ)", "impact": "35+ peaceful stress-reduction campus retreats"}
    ]
    
    q_map = {
        "physical": "Physical",
        "intelligence": "Intelligence",
        "emotional": "Emotional",
        "spiritual": "Spiritual"
    }
    
    filtered = []
    for item in initiatives:
        if quotient != "all" and q_map.get(quotient, "").lower() not in item["quotient"].lower():
            continue
        if keyword:
            kw = keyword.lower()
            if kw not in item["title"].lower() and kw not in item["impact"].lower() and kw not in item["quotient"].lower():
                continue
        filtered.append(item)
        
    return {
        "success": True,
        "initiatives": filtered or initiatives[:4],
        "relevant_context": [c["content"] for c in chunks[:1]]
    }


def fn_get_active_campaigns(**kwargs):
    campaigns = Campaign.query.filter_by(is_active=True).all()
    camp_list = []
    for c in campaigns:
        camp_list.append({
            "slug": c.slug,
            "title": c.title,
            "tagline": c.tagline,
            "targetAmount": c.target_amount,
            "raisedAmount": c.raised_amount,
            "donorsCount": c.donors_count,
            "progressPercent": min(100, round((c.raised_amount / c.target_amount) * 100)) if c.target_amount > 0 else 0,
            "impactText": c.impact_text,
            "badge": c.badge
        })
    return {
        "success": True,
        "campaigns": camp_list,
        "taxExemption": "50% tax deduction under Section 80G applies to all campaigns"
    }


def fn_calculate_80g_tax_benefit(donation_amount, tax_bracket_percentage=30, **kwargs):
    amount = float(donation_amount or 0)
    eligible_deduction = amount * 0.50
    rate = float(tax_bracket_percentage or 30) / 100.0
    estimated_tax_saved = round(eligible_deduction * rate, 2)
    effective_cost = round(amount - estimated_tax_saved, 2)
    
    return {
        "success": True,
        "donationAmount": amount,
        "section": "Section 80G, Indian Income Tax Act",
        "eligibleDeductionAmount": eligible_deduction,
        "appliedTaxBracket": f"{int(rate * 100)}%",
        "estimatedTaxSaved": estimated_tax_saved,
        "effectiveDonationCost": effective_cost,
        "note": "Donors receive instant official 80G receipt valid for ITR filing."
    }


def fn_submit_community_enquiry(name, email, category="General", message="", urgency="standard", phone=None, **kwargs):
    from datetime import datetime, timezone
    ref = f"ENQ-261120-{int(datetime.now(timezone.utc).timestamp()) % 10000:04d}"
    
    # Check if this email corresponds to a member
    member = CommunityMember.query.filter_by(email=email.strip().lower()).first()
    member_id = member.id if member else None
    
    enquiry = AIEnquiry(
        enquiry_ref=ref,
        member_id=member_id,
        name=name.strip(),
        email=email.strip().lower(),
        phone=phone.strip() if phone else None,
        category=category,
        urgency=urgency,
        message=message,
        source="ai_chat",
        status="new"
    )
    
    # Auto-assign administrator role according to category & urgency
    if category == "Mental Health Support" or urgency == "crisis":
        enquiry.assigned_admin = "counselor"
        enquiry.ai_suggested_response = "Urgent counseling needed. Provide 24/7 hotline (+91 76077 70942) and prioritize tele-session."
    elif category == "Volunteering":
        enquiry.assigned_admin = "coordinator"
        enquiry.ai_suggested_response = "New volunteer lead. Send orientation details and chapter location options."
    elif category == "Donation & 80G" or category == "CSR & Institutional":
        enquiry.assigned_admin = "superadmin"
        enquiry.ai_suggested_response = "Donation / CSR enquiry. Provide 80G registration documentation and bank wire details."
    else:
        enquiry.assigned_admin = "coordinator"
        enquiry.ai_suggested_response = "General enquiry. Respond via email within 24 hours."

    db.session.add(enquiry)
    
    # Log in member history if member exists
    if member:
        member.add_participation("enquiry_submitted", {
            "ref": ref,
            "category": category,
            "message": message[:80]
        })
        
    db.session.commit()
    
    return {
        "success": True,
        "enquiryRef": ref,
        "category": category,
        "urgency": urgency,
        "assignedRole": enquiry.assigned_admin,
        "message": f"Your enquiry #{ref} has been safely logged. An administrator ({enquiry.assigned_admin}) has been notified."
    }


def fn_create_assistance_request(name, category, description, confirmation=False,
                                 email=None, phone=None, city=None, area=None,
                                 urgency="standard", **kwargs):
    if confirmation is not True:
        return {
            "success": False,
            "message": "Request was not created because beneficiary confirmation was not provided."
        }
    if not str(name).strip() or len(str(description).strip()) < 10:
        return {
            "success": False,
            "message": "Name and a sufficiently detailed description are required."
        }
    ref = f"REQ-{uuid.uuid4().hex[:10].upper()}"
    item = AssistanceRequest(
        request_ref=ref,
        name=str(name).strip()[:100],
        email=str(email).strip().lower() if email else None,
        phone=str(phone).strip() if phone else None,
        category=str(category).strip()[:60],
        description=str(description).strip(),
        city=str(city).strip() if city else None,
        area=str(area).strip() if area else None,
        urgency=str(urgency).lower(),
        status="Submitted",
        beneficiary_confirmation=True,
    )
    db.session.add(item)
    db.session.flush()
    db.session.add(AssistanceStatusHistory(
        request_id=item.id,
        from_status=None,
        to_status="Submitted",
        actor="AI Assistant",
        notes="Created only after explicit beneficiary confirmation.",
    ))
    db.session.commit()
    return {
        "success": True,
        "requestRef": ref,
        "category": category,
        "status": "Submitted",
        "message": f"Your assistance request {ref} was created. You can track it with this reference.",
    }


def fn_get_volunteer_opportunities(interest_area=None, city=None, **kwargs):
    opportunities = [
        {
            "id": "vol-food-kanpur",
            "title": "Annakshetra Community Kitchen Volunteer",
            "city": "Kanpur (Bithoor)",
            "commitment": "Weekends (Sat/Sun 11 AM - 3 PM)",
            "category": "Hunger Relief",
            "description": "Assist in wholesome food preparation, packing, and meal delivery to needy families."
        },
        {
            "id": "vol-ghats-varanasi",
            "title": "Ghats Night Hunger & Warmth Drive",
            "city": "Varanasi (Kashi)",
            "commitment": "Friday Nights (8:30 PM - 11 PM)",
            "category": "Hunger Relief & Winter Protection",
            "description": "IIT BHU alumni-led drive serving hot meals and blankets to elderly pavement dwellers."
        },
        {
            "id": "vol-tutor-kanpur",
            "title": "After-School STEM & English Tutor",
            "city": "Kanpur / Prayagraj",
            "commitment": "4-6 hours weekly",
            "category": "Education & Tutoring",
            "description": "Teach mathematics, science, or basic computer skills to underprivileged school students."
        },
        {
            "id": "vol-mental-health",
            "title": "Peer Mental Wellness Ambassador",
            "city": "Campus / Hybrid",
            "commitment": "Flexible",
            "category": "Youth Mental Health",
            "description": "Help organize suicide prevention awareness workshops and share counseling hotline resources."
        },
        {
            "id": "vol-digital",
            "title": "Digital Storytelling & Social Media Volunteer",
            "city": "Remote",
            "commitment": "Flexible 3 hours weekly",
            "category": "Digital & Creative",
            "description": "Create reels, graphics, and impact stories to expand Karunam's reach."
        }
    ]
    
    filtered = []
    for opp in opportunities:
        if city and city.lower() not in opp["city"].lower() and "remote" not in opp["city"].lower():
            continue
        if interest_area and interest_area.lower() not in opp["category"].lower() and interest_area.lower() not in opp["title"].lower():
            continue
        filtered.append(opp)
        
    return {
        "success": True,
        "opportunities": filtered or opportunities,
        "applicationUrl": "get-involved"
    }


def fn_get_personalized_recommendations(interests=None, city=None, **kwargs):
    interests = interests or []
    events = CommunityEvent.query.filter_by(registration_open=True).all()
    campaigns = Campaign.query.filter_by(is_active=True).all()
    
    rec_events = []
    for ev in events:
        rec_events.append({
            "slug": ev.slug,
            "title": ev.title,
            "dateTime": ev.date_time_text,
            "location": ev.location,
            "category": ev.category,
            "description": ev.description
        })
        
    rec_campaigns = []
    for c in campaigns:
        rec_campaigns.append({
            "slug": c.slug,
            "title": c.title,
            "raisedAmount": c.raised_amount,
            "targetAmount": c.target_amount,
            "impactText": c.impact_text
        })
        
    return {
        "success": True,
        "recommendedEvents": rec_events[:2],
        "recommendedCampaigns": rec_campaigns[:2],
        "personalizedTips": [
            "Join our upcoming Annakshetra drive to witness on-ground compassion.",
            "All contributions qualify for 50% tax exemption under Section 80G."
        ]
    }


def fn_lookup_member_profile(email, **kwargs):
    if not email:
        return {"success": False, "message": "Email is required"}
        
    member = CommunityMember.query.filter_by(email=email.strip().lower()).first()
    if not member:
        return {
            "success": False,
            "found": False,
            "message": f"No registered member profile found for {email}. You can register anytime to track your engagement."
        }
        
    return {
        "success": True,
        "found": True,
        "member": member.to_dict(include_history=True)
    }


def fn_update_member_preferences(email, newsletter_opt_in=None, event_alerts_opt_in=None, interests=None, **kwargs):
    if not email:
        return {"success": False, "message": "Email is required"}
        
    member = CommunityMember.query.filter_by(email=email.strip().lower()).first()
    if not member:
        return {"success": False, "message": f"Member with email {email} was not found."}
        
    if newsletter_opt_in is not None:
        member.newsletter_opt_in = bool(newsletter_opt_in)
    if event_alerts_opt_in is not None:
        member.event_alerts_opt_in = bool(event_alerts_opt_in)
    if interests is not None:
        member.set_interests(interests)
        
    member.add_participation("preferences_updated", {
        "newsletter_opt_in": member.newsletter_opt_in,
        "event_alerts_opt_in": member.event_alerts_opt_in
    })
    
    db.session.commit()
    
    return {
        "success": True,
        "message": "Preferences updated successfully.",
        "member": member.to_dict(include_history=False)
    }


def fn_navigate_website(target_page, sub_tab=None, reason=None, **kwargs):
    return {
        "success": True,
        "action": "navigate",
        "targetPage": target_page,
        "subTab": sub_tab,
        "reason": reason or f"Navigating you to {target_page}."
    }


# Tool Dispatch Table
TOOL_DISPATCH = {
    "get_foundation_info": fn_get_foundation_info,
    "search_initiatives": fn_search_initiatives,
    "get_active_campaigns": fn_get_active_campaigns,
    "calculate_80g_tax_benefit": fn_calculate_80g_tax_benefit,
    "submit_community_enquiry": fn_submit_community_enquiry,
    "create_assistance_request": fn_create_assistance_request,
    "get_volunteer_opportunities": fn_get_volunteer_opportunities,
    "get_personalized_recommendations": fn_get_personalized_recommendations,
    "lookup_member_profile": fn_lookup_member_profile,
    "update_member_preferences": fn_update_member_preferences,
    "navigate_website": fn_navigate_website
}


def execute_tool(tool_name, arguments, context=None):
    """Executes an approved tool with arguments, ensuring sandbox security."""
    fn = TOOL_DISPATCH.get(tool_name)
    if not fn:
        return {"error": f"Tool '{tool_name}' is not recognized or not approved."}
        
    try:
        if isinstance(arguments, str):
            try:
                arguments = json.loads(arguments)
            except Exception:
                arguments = {}
        arguments = arguments or {}
        return fn(**arguments)
    except Exception as e:
        return {"error": f"Error executing tool '{tool_name}': {str(e)}"}

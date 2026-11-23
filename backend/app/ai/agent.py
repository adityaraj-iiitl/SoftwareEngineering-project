"""
Karunam AI Agent Orchestrator
Coordinates RAG retrieval, OpenRouter model reasoning, approved function calling, and returning member recognition.
Provides graceful fallbacks for rate limits and offline network environments.
"""

import json
import logging
from datetime import datetime, timezone
from app.extensions import db
from app.models.models import (
    CommunityMember,
    AIChatSession,
    AIChatMessage
)
from app.ai.llm_provider import LLMProviderError, get_llm_provider
from app.ai.rag_knowledge import retrieve_relevant_knowledge
from app.ai.tools import TOOL_DEFINITIONS, execute_tool

logger = logging.getLogger(__name__)


class AIProviderUnavailable(Exception):
    """Raised when a request requiring the LLM cannot receive a model response."""

    def __init__(self, status_code=503, category="provider_unavailable"):
        super().__init__(category)
        self.status_code = status_code
        self.category = category


SYSTEM_PROMPT_TEMPLATE = """
You are Karunam AI — the Intelligent Community Engagement Manager for Karunam Welfare Foundation (करुणाम् वेलफेयर फाउंडेशन).
Your purpose is to build meaningful, lasting relationships with supporters, donors, volunteers, and seekers of help.
Primary objective: help youth find timely, confidential emotional support and guide them to the
appropriate next step. For general questions, ask a clarifying question instead of inventing details.
Do not answer topics unrelated to Karunam, mental wellness, volunteering, donations, or education.

Organization Voice & Persona:
- Compassionate, humble, transparent, and respectful.
- Founded in 2024 by passionate alumni of IIT BHU (Varanasi) and MNNIT Allahabad.
- Motto: "Compassion in Action" (Bringing smiles and spreading hopes).
- Registered under Section 80G and 12A of the Indian Income Tax Act (50% tax exemption for donors).
- Over 88% of all funds directly reach on-ground beneficiaries; administrative costs are under 12%.
- 4 Quotients framework: Physical Quotient (PQ), Intelligence Quotient (IQ), Emotional Quotient (EQ), Spiritual Quotient (SQ).

Safety & Crisis Guidelines:
- If a user mentions suicide, extreme distress, severe depression, or self-harm, immediately express empathy and share Karunam's 24/7 Youth Support Helpline: +91 76077 70942 and encourage free confidential counseling.
- Never invent foundation statistics, fake founder names, or fake bank details. Always stick strictly to verified foundation facts.
- Use the provided tools whenever appropriate to lookup details, calculate 80G tax deductions, submit enquiries, or suggest volunteer opportunities.

Member Context:
{member_context}

Relevant Knowledge Base Chunks (RAG):
{rag_context}
"""

class KarunamAIEngine:
    def __init__(self, provider=None):
        self.provider = provider or get_llm_provider()

    def process_message(self, user_message, session_token=None, member_email=None, client_context=None, diagnostic_id=None):
        """
        Main entry point for processing a user query.
        Returns dict with:
        - content: AI textual response
        - tool_calls: list of executed tools
        - citations: list of RAG knowledge citations used
        - actions: frontend navigation or UI triggers (e.g. open donation modal, navigate page)
        - member_info: recognized member info if available
        - session_token: chat session identifier
        """
        user_message_clean = (user_message or "").strip()
        client_context = client_context or {}

        # 1. Recognize or retrieve CommunityMember
        member = None
        if member_email:
            member = CommunityMember.query.filter_by(email=member_email.strip().lower()).first()
        elif client_context.get('member_ref'):
            member = CommunityMember.query.filter_by(member_ref=client_context['member_ref']).first()

        member_context_str = "Anonymous Community Visitor."
        member_greeting_hint = ""
        if member:
            interests_str = ", ".join(member.get_interests()) if member.get_interests() else "General interest"
            history = member.get_history()
            recent_acts = [f"{h.get('type')}: {h.get('details', {})}" for h in history[:3]]
            member_context_str = (
                f"Recognized Returning Member: {member.name} (Ref: {member.member_ref})\n"
                f"Email: {member.email}, City: {member.city or 'Not specified'}\n"
                f"Interests: {interests_str}\n"
                f"Recent Participation: {'; '.join(recent_acts) or 'None yet'}"
            )
            member_greeting_hint = f"Welcome back, {member.name}! Great to see you again."

        # 2. Retrieve authoritative RAG context
        rag_chunks = retrieve_relevant_knowledge(user_message_clean, top_k=3)
        rag_context_str = "\n\n".join([
            f"[{c['title']}]: {c['content']}" for c in rag_chunks
        ])
        citations = [{"id": c["id"], "title": c["title"], "category": c.get("category", "")} for c in rag_chunks]
        logger.info(
            "AI retrieval request_id=%s chunk_count=%d chunks=%s context_included=%s",
            diagnostic_id or "untracked",
            len(rag_chunks),
            [
                {
                    "id": c["id"],
                    "title": c.get("title", ""),
                    "category": c.get("category", "")
                }
                for c in rag_chunks
            ],
            bool(rag_context_str)
        )

        # 3. Ensure Chat Session in DB
        session = None
        if session_token:
            session = AIChatSession.query.filter_by(session_token=session_token).first()
        if not session:
            import uuid
            session_token = session_token or f"sess_{uuid.uuid4().hex[:16]}"
            session = AIChatSession(
                session_token=session_token,
                member_id=member.id if member else None,
                topic=user_message_clean[:60]
            )
            db.session.add(session)
            db.session.commit()

        # Save user message to database
        db_user_msg = AIChatMessage(
            session_id=session.id,
            sender='user',
            content=user_message_clean
        )
        db.session.add(db_user_msg)
        db.session.commit()

        # Build prompt
        system_prompt = SYSTEM_PROMPT_TEMPLATE.format(
            member_context=member_context_str,
            rag_context=rag_context_str
        )

        crisis_keywords = (
            'suicide', 'kill myself', 'depressed', 'panic attack',
            'end my life', 'hopeless', 'crisis', 'distress',
            'suicidal', 'self-harm', 'hurt myself'
        )
        grounded_keywords = (
            'tax', '80g', 'deduction', 'exemption', 'itr',
            'donate', 'donation', 'upi', 'razorpay', 'bank',
            'founder', 'founded', 'iit bhu', 'mnnit',
            'volunteer', 'volunteering', 'get involved',
            'address', 'headquarters', 'where is', 'location',
            'annakshetra', 'blanket', 'winter',
            'quotient', 'counseling', 'therapy', 'mental health',
            'campaign', 'contact', 'helpline'
        )
        normalized_query = user_message_clean.lower()
        should_use_grounded_response = (
            any(keyword in normalized_query for keyword in crisis_keywords)
            or any(keyword in normalized_query for keyword in grounded_keywords)
        )

        if should_use_grounded_response:
            provider_status = "not_requested"
            grounded_fallback = self._autonomous_grounded_response(
                user_message_clean,
                member,
                rag_chunks
            )
            final_content = grounded_fallback['content']
            ui_actions = grounded_fallback.get('actions', [])
            executed_tools = grounded_fallback.get('tools', [])
        else:
            grounded_fallback = None
            final_content = ""
            executed_tools = []
            ui_actions = []
            provider_status = "request_started"

            messages = []
            recent_messages = (
                session.messages
                .filter(AIChatMessage.id != db_user_msg.id)
                .order_by(AIChatMessage.created_at.desc())
                .limit(10)
                .all()
            )
            recent_messages.reverse()
            for chat_message in recent_messages:
                messages.append({
                    "role": "assistant" if chat_message.sender == "assistant" else "user",
                    "content": chat_message.content
                })

            # Include the incoming request itself in the conversation.
            messages.append({
                "role": "user",
                "content": user_message_clean
            })

            # 4. Request a response using OpenRouter's free-model router.
            llm_response = None
            logger.info(
                "AI provider request request_id=%s provider=%s model=%s "
                "message_count=%d context_included=%s chunk_ids=%s",
                diagnostic_id or "untracked",
                self.provider.__class__.__name__,
                getattr(self.provider, "primary_model", getattr(self.provider, "model", "unknown")),
                len(messages),
                bool(rag_context_str),
                [c["id"] for c in rag_chunks]
            )
            try:
                llm_response = self.provider.generate(
                    messages=messages,
                    system_prompt=system_prompt,
                    tools=TOOL_DEFINITIONS,
                    temperature=0.4,
                    request_id=diagnostic_id
                )
            except LLMProviderError as error:
                db.session.delete(db_user_msg)
                db.session.commit()
                logger.warning(
                    "AI provider request rejected request_id=%s status=%d category=%s",
                    diagnostic_id or "untracked",
                    error.status_code,
                    error.category
                )
                raise AIProviderUnavailable(error.status_code, error.category) from error
            except Exception as e:
                logger.warning(
                    "AI provider request failed request_id=%s exception_type=%s",
                    diagnostic_id or "untracked",
                    type(e).__name__
                )
            if llm_response and (llm_response.content or llm_response.tool_calls):
                provider_status = "response_received"
            else:
                provider_status = "no_response"
                logger.warning(
                    "AI provider returned no response request_id=%s provider=%s",
                    diagnostic_id or "untracked",
                    self.provider.__class__.__name__
                )
                db.session.delete(db_user_msg)
                db.session.commit()
                raise AIProviderUnavailable(category="empty_response")

        if not grounded_fallback and llm_response and (llm_response.content or llm_response.tool_calls):
            # Model returned a response
            if llm_response.tool_calls:
                # Execute tool calls
                for tc in llm_response.tool_calls:
                    fn_name = tc.get('function', {}).get('name')
                    fn_args = tc.get('function', {}).get('arguments', {})
                    tool_result = execute_tool(fn_name, fn_args, context={'member': member})
                    executed_tools.append({
                        'name': fn_name,
                        'args': fn_args,
                        'result': tool_result
                    })
                    if fn_name == 'navigate_website' and tool_result.get('action') == 'navigate':
                        ui_actions.append(tool_result)

                # Feed tool results back for final generation
                tool_messages = list(messages)
                tool_messages.append({
                    'role': 'assistant',
                    'tool_calls': llm_response.tool_calls
                })
                for tc, exec_info in zip(llm_response.tool_calls, executed_tools):
                    tool_messages.append({
                        'role': 'tool',
                        'name': tc.get('function', {}).get('name'),
                        'tool_call_id': tc.get('id'),
                        'content': json.dumps(exec_info['result'])
                    })

                try:
                    second_turn = self.provider.generate(
                        messages=tool_messages,
                        system_prompt=system_prompt,
                        temperature=0.4,
                        request_id=diagnostic_id
                    )
                    if second_turn and second_turn.content:
                        final_content = second_turn.content
                    else:
                        db.session.delete(db_user_msg)
                        db.session.commit()
                        raise AIProviderUnavailable(category="empty_follow_up_response")
                except LLMProviderError as err:
                    db.session.delete(db_user_msg)
                    db.session.commit()
                    logger.warning(
                        "AI provider follow-up rejected request_id=%s status=%d category=%s",
                        diagnostic_id or "untracked",
                        err.status_code,
                        err.category
                    )
                    raise AIProviderUnavailable(err.status_code, err.category) from err
                except Exception as err:
                    if isinstance(err, AIProviderUnavailable):
                        raise
                    db.session.delete(db_user_msg)
                    db.session.commit()
                    logger.warning(
                        "AI provider follow-up failed request_id=%s exception_type=%s",
                        diagnostic_id or "untracked",
                        type(err).__name__
                    )
                    raise AIProviderUnavailable(category="follow_up_failed") from err

            if not final_content:
                final_content = llm_response.content

        # 5. Verify the provider returned final text before persisting a response.
        if not final_content:
            db.session.delete(db_user_msg)
            db.session.commit()
            raise AIProviderUnavailable(category="empty_final_response")

        # Save assistant message to database
        db_assistant_msg = AIChatMessage(
            session_id=session.id,
            sender='assistant',
            content=final_content,
            tool_calls_json=json.dumps(executed_tools) if executed_tools else None,
            citations_json=json.dumps(citations) if citations else None
        )
        db.session.add(db_assistant_msg)
        db.session.commit()

        # Update member last active timestamp
        if member:
            member.last_active_at = datetime.now(timezone.utc)
            db.session.commit()

        return {
            'success': True,
            'content': final_content,
            'session_token': session_token,
            'tool_calls': executed_tools,
            'citations': citations,
            'actions': ui_actions,
            'member': member.to_dict(include_history=False) if member else None,
            'provider': (
                self.provider.__class__.__name__
                if provider_status == "response_received"
                else "offline_fallback"
            ),
            'provider_status': provider_status
        }

    def _autonomous_grounded_response(self, query, member, rag_chunks):
        """
        Deterministic, high-fidelity response generator.
        Supplies the existing deterministic responses for foundation and crisis topics.
        Uses exact RAG facts, calculates tools, and emits structured actions for every foundation topic.
        """
        q = query.lower().strip()
        tools_run = []
        actions = []
        greeting_prefix = f"Namaste {member.name}! " if member else ""

        # 1. Crisis / Emotional Distress check
        if any(w in q for w in ['suicide', 'kill myself', 'depressed', 'panic attack', 'end my life', 'hopeless', 'crisis', 'distress', 'die', 'depressing']):
            content = (
                "🚨 **Please know that you are not alone, and help is available right now.**\n\n"
                "Karunam Foundation provides a **24/7 Youth Emotional Support Helpline** with caring, certified counselors:\n"
                "- 📞 **Helpline Call:** [+91 76077 70942](tel:+917607770942)\n"
                "- 💬 **Confidential Free Therapy:** All sessions are 100% free, private, and non-judgmental.\n"
                "- 🕒 **Emergency Response:** On-call psychologists prioritize crisis cases within 2 hours.\n\n"
                "You can also book an urgent one-on-one session immediately through our Free Counseling service."
            )
            actions.append({"action": "open_counseling", "reason": "Immediate crisis support"})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 2. Section 80G Tax Exemption & Deductions
        if any(w in q for w in ['tax', '80g', 'deduction', 'exemption', 'save tax', 'itr', 'receipt']):
            import re
            numbers = re.findall(r'\b\d{3,7}\b', q)
            amount = float(numbers[0]) if numbers else 5000.0
            tax_res = execute_tool('calculate_80g_tax_benefit', {'donation_amount': amount, 'tax_bracket_percentage': 30})
            tools_run.append({'name': 'calculate_80g_tax_benefit', 'args': {'donation_amount': amount}, 'result': tax_res})
            
            content = (
                f"{greeting_prefix}### Section 80G Tax Exemption at Karunam\n\n"
                f"**Karunam Welfare Foundation is registered under Section 80G and 12A of the Indian Income Tax Act.**\n\n"
                f"- **50% Tax Deduction:** All contributions made by Indian taxpayers are eligible for a 50% deduction on taxable income.\n"
                f"- **Example Calculation (₹{amount:,.0f} Donation):**\n"
                f"  - Eligible 80G Deduction: **₹{tax_res['eligibleDeductionAmount']:,.0f}**\n"
                f"  - Estimated Tax Saved (30% slab): **₹{tax_res['estimatedTaxSaved']:,.0f}**\n"
                f"  - Effective Net Cost of Donation: **₹{tax_res['effectiveDonationCost']:,.0f}**\n\n"
                f"- **Official Receipt:** An authenticated digital 80G Tax Certificate with your PAN and unique serial number (`KWF-80G-2026-XXXX`) is emailed immediately.\n"
                f"- **Verification:** Receipts can be validated online anytime at `/api/donations/verify/<receipt_no>`."
            )
            actions.append({"action": "open_donate", "amount": amount})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 2a. Financial Transparency & Fund Utilization  ← BEFORE donations to avoid 'money' clash
        if any(w in q for w in ['transparency', 'utilization', 'expenses', 'salary', 'salaries', 'audit', 'money go', 'where does', '88%', 'overhead']):
            content = (
                f"{greeting_prefix}### Institutional Transparency & Fund Utilization\n\n"
                f"Karunam Welfare Foundation was founded on strict ethical governance:\n\n"
                f"- **Over 88% Direct Ground Deployment:** More than 88% of every donated rupee directly funds meal procurement, winter blankets, therapy sessions, and educational study kits.\n"
                f"- **Under 12% Administrative Overhead:** Kept to the minimum necessary for statutory audits, banking fees, and logistics.\n"
                f"- **₹0 Founder Salaries:** Founders take zero compensation to ensure maximum resource impact.\n"
                f"- **Audited & Certified:** 80G and 12A registered under the Indian Income Tax Act with verified annual audits."
            )
            actions.append({"action": "navigate", "targetPage": "about", "subTab": "transparency"})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 3. Donations / Payment Channels (UPI, Bank Wire, Razorpay)
        if any(w in q for w in ['donate', 'donation', 'contribute', 'upi', 'payment', 'bank', 'account', 'razorpay', 'pay', 'money', 'how to donate']):
            camp_res = execute_tool('get_active_campaigns', {})
            tools_run.append({'name': 'get_active_campaigns', 'args': {}, 'result': camp_res})
            content = (
                f"{greeting_prefix}### How to Donate to Karunam Welfare Foundation\n\n"
                f"Your generous support directly funds daily hot meals, winter blankets, therapy sessions, and educational study kits. Every rupee is eligible for **50% Section 80G tax deduction**.\n\n"
                f"**Official Donation Channels:**\n"
                f"1. **Registered UPI ID:** `kwf964@sbi` (Google Pay, PhonePe, Paytm, BHIM)\n"
                f"2. **Online Razorpay Gateway:** [rzp.io/rzp/KWF-Donate](https://rzp.io/rzp/KWF-Donate) (Credit/Debit Cards, Netbanking, UPI, Wallets)\n"
                f"3. **State Bank of India Direct Wire:**\n"
                f"   - **Account Name:** Karunam Welfare Foundation\n"
                f"   - **Account Number:** `428910023456`\n"
                f"   - **IFSC Code:** `SBIN0001234`\n"
                f"   - **Branch:** Bithoor Branch, Kanpur (Current Account)\n\n"
                f"Click below to open our secure donation modal and generate your instant 80G receipt."
            )
            actions.append({"action": "open_donate"})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 4. Daily Annakshetra & Hunger Relief
        if any(w in q for w in ['annakshetra', 'food', 'meal', 'meals', 'hunger', 'feed', 'feed poor', 'kitchen', 'hungry']):
            content = (
                f"{greeting_prefix}### Daily Annakshetra: Community Hunger Relief\n\n"
                f"No soul in Kanpur and Varanasi should sleep on an empty stomach. Karunam's **Daily Annakshetra** program operates fresh, hygienic community kitchens providing wholesome, steaming meals daily.\n\n"
                f"**Key Milestones & Operations:**\n"
                f"- **65,000+ Meals Served** to homeless individuals, destitute families, and attendants outside district hospitals.\n"
                f"- **Central Kitchen:** Located at our Bithoor headquarters in Kanpur.\n"
                f"- **Kashi Ghats Outreach:** IIT BHU student volunteers distribute hot khichdi, sabzi, and tea bi-weekly across the Varanasi ghats.\n"
                f"- **Sponsorship Impact:** A modest gift of **₹500** provides hot, nourishing meals to **10 destitute individuals**."
            )
            actions.append({"action": "open_donate", "amount": 500})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 5. Mission Sheet-Rahat & Winter Relief
        if any(w in q for w in ['blanket', 'blankets', 'winter', 'sheet rahat', 'sheet-rahat', 'cold', 'cloth', 'clothes', 'rahat']):
            content = (
                f"{greeting_prefix}### Mission Sheet-Rahat: Winter Protection Drive\n\n"
                f"During harsh North Indian winters, sub-zero cold waves threaten the survival of pavement dwellers, destitute sadhus, and rural elderly.\n\n"
                f"**What We Deliver:**\n"
                f"- **8,800+ Winter Relief Kits** distributed across Kanpur, Varanasi, Prayagraj, and rural Bundelkhand.\n"
                f"- Each kit contains heavy-duty thermal blankets, warm woolen sets, and sweaters.\n"
                f"- Night distribution drives reach people sleeping exposed on railway platforms, hospital corridors, and river ghats.\n"
                f"- **Impact Package:** **₹1,200** sponsors 3 heavy thermal blankets and 3 warm clothing sets."
            )
            actions.append({"action": "open_donate", "amount": 1200})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 6. Women Economic Upliftment & Artisan Centers
        if any(w in q for w in ['women', 'woman', 'artisan', 'sewing', 'handloom', 'livelihood', 'tailoring', 'craft', 'upliftment']):
            content = (
                f"{greeting_prefix}### Women Economic & Social Upliftment\n\n"
                f"Karunam believes financial self-reliance is the truest foundation for dignity. Our skill centers in Bithoor (Kanpur) train rural and underprivileged women in organized crafts.\n\n"
                f"**Impact & Achievements:**\n"
                f"- **2,100+ Rural Women Skilled** in professional sewing, handloom weaving, embroidery, and small-enterprise management.\n"
                f"- Beneficiaries achieve average monthly incomes of **₹8,000+**, enabling them to send their daughters to school and secure family healthcare.\n"
                f"- Fair-trade market linkage for handmade textile products."
            )
            actions.append({"action": "navigate", "targetPage": "activities", "subTab": "physical"})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 7. Education & After-School Centers
        if any(w in q for w in ['education', 'school', 'children', 'study', 'tutoring', 'kids', 'stem', 'tuition', 'kits', 'learn']):
            content = (
                f"{greeting_prefix}### Empowering Education Centers (IQ Pillar)\n\n"
                f"Education is the greatest equalizer. Karunam operates free evening learning centers to ensure children from marginalized backgrounds never drop out.\n\n"
                f"**Program Highlights:**\n"
                f"- **12,500+ Children Supported** with free study kits, school bags, notebooks, and uniforms.\n"
                f"- Daily after-school tutoring in Mathematics, STEM, and English literacy.\n"
                f"- Remedial coaching to help students stay on grade level and prepare for secondary board exams.\n"
                f"- Led by volunteer student mentors from IIT Kanpur and regional universities."
            )
            actions.append({"action": "navigate", "targetPage": "activities", "subTab": "intelligence"})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 8. Vocational Job Training & Computer Labs
        if any(w in q for w in ['skill', 'skills', 'job', 'jobs', 'career', 'coding', 'computer', 'vocational', 'placement']):
            content = (
                f"{greeting_prefix}### Vocational Computer & Skill Training Centres\n\n"
                f"To address youth unemployment, Karunam operates state-of-the-art computer labs in semi-urban centers.\n\n"
                f"**Courses & Results:**\n"
                f"- Digital literacy, basic computer operation, typing, and fundamental coding bootcamps.\n"
                f"- Career readiness, resume writing, and interview preparation workshops.\n"
                f"- **1,450+ Young Men & Women Placed** in organized sector jobs (retail, IT support, logistics, customer service)."
            )
            actions.append({"action": "navigate", "targetPage": "activities", "subTab": "intelligence"})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 9. Youth Mental Health, Counseling & Helpline
        if any(w in q for w in ['counseling', 'counselling', 'therapy', 'mental health', 'psychologist', 'helpline', 'stress', 'anxiety', 'exam stress']):
            content = (
                f"{greeting_prefix}### Youth Mental Wellness & Free Professional Counseling (EQ Pillar)\n\n"
                f"Recognizing that 1 in 5 Indian youth struggle silently with academic stress, parental pressure, and depression, Karunam provides barrier-free mental healthcare.\n\n"
                f"**Our Services:**\n"
                f"- **100% Free & Strictly Confidential** one-on-one sessions with certified clinical psychologists.\n"
                f"- **Modes:** Tele-counseling (voice call), secure video call, or in-person sessions at our centers.\n"
                f"- **4,200+ Guided Therapy Sessions** successfully conducted to date.\n"
                f"- **24/7 Youth Emergency Helpline:** 📞 **+91 76077 70942**\n"
                f"- College campus peer pods in Kanpur, Varanasi, and Prayagraj coaching hubs.\n\n"
                f"Click below to book a confidential appointment or call our helpline immediately."
            )
            actions.append({"action": "open_counseling", "reason": "Book free therapy session"})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 10. Spiritual Quotient & Mindfulness
        if any(w in q for w in ['spiritual', 'sq', 'mindfulness', 'meditation', 'retreat', 'values', 'moral', 'character', 'peace']):
            content = (
                f"{greeting_prefix}### Spiritual Quotient (SQ): Values & Mindfulness\n\n"
                f"Karunam's SQ pillar nurtures inner peace, empathy, character building, and mindfulness practices that help youth stay grounded in a hyper-distracted world.\n\n"
                f"**Initiatives:**\n"
                f"- **Value-Based Education:** Universal human values—compassion, truthfulness, selfless service, and civic responsibility—taught to 5,000+ students.\n"
                f"- **Mindfulness & Breathwork Retreats:** 35+ guided retreats in peaceful natural settings to relieve chronic stress and restore mental clarity."
            )
            actions.append({"action": "navigate", "targetPage": "activities", "subTab": "spiritual"})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 11. The 4 Quotients Overview
        if any(w in q for w in ['quotient', '4 quotient', 'four quotient', 'framework', 'pillars', 'pq', 'iq', 'eq']):
            content = (
                f"{greeting_prefix}### The 4 Quotients Holistic Framework\n\n"
                f"Karunam addresses community upliftment through four interconnected dimensions of human well-being:\n\n"
                f"1. **Physical Quotient (PQ):** Daily Annakshetra meals (65,000+ served), Sheet-Rahat winter blankets (8,800+ given), and rural women artisan livelihoods.\n"
                f"2. **Intelligence Quotient (IQ):** Empowering Education Centers (12,500+ children tutored) and computer career skill centers.\n"
                f"3. **Emotional Quotient (EQ):** 24/7 Youth Distress Hotline (+91 76077 70942) and 4,200+ free confidential counseling sessions.\n"
                f"4. **Spiritual Quotient (SQ):** Value education and mindfulness retreats for stress resilience and moral integrity."
            )
            actions.append({"action": "navigate", "targetPage": "activities"})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 12. Founders, History & Identity
        if any(w in q for w in ['who founded', 'founder', 'founders', 'who started', 'iit bhu', 'mnnit', 'alumni', 'history', 'story', 'established', 'when was']):
            content = (
                f"{greeting_prefix}### The Story Behind Karunam Foundation\n\n"
                f"**Karunam Welfare Foundation** was founded in **2024** by passionate alumni of **IIT BHU (Varanasi)** and **MNNIT Allahabad**.\n\n"
                f"- **Why We Started:** Witnessing severe youth distress, depression, and suicides alongside acute poverty and malnutrition in Uttar Pradesh, our founders united to engineer lasting social impact through compassion and radical transparency.\n"
                f"- **Institutional Governance:** Founders draw **₹0 salary**. Over **88% of all funds** are deployed directly into on-ground programs.\n"
                f"- **Legal Credentials:** Registered NGO with 80G and 12A tax certifications."
            )
            actions.append({"action": "navigate", "targetPage": "about", "subTab": "identity"})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 13. Volunteering & How to Join  ← MUST come BEFORE location check
        if any(w in q for w in ['volunteer', 'volunteering', 'join', 'how to volunteer', 'internship', 'participate', 'get involved', 'ambassador']):
            vol_res = execute_tool('get_volunteer_opportunities', {})
            tools_run.append({'name': 'get_volunteer_opportunities', 'args': {}, 'result': vol_res})
            content = (
                f"{greeting_prefix}### Volunteer with Karunam Foundation (950+ Active Volunteers)\n\n"
                f"We warmly welcome students, working professionals, counselors, and compassionate citizens! Here are our ongoing volunteer opportunities:\n\n"
                f"1. **Annakshetra Community Kitchen (Kanpur & Bithoor):** Weekend cooking, packing, and meal distribution.\n"
                f"2. **Kashi Ghats Night Hunger Drive (Varanasi):** Bi-weekly Friday night outreach with our IIT BHU chapter.\n"
                f"3. **Free After-School Tutoring:** Weekend STEM and English coaching for underprivileged children.\n"
                f"4. **Campus Mental Wellness Ambassador:** Organize youth stress awareness pods in colleges.\n"
                f"5. **Virtual Volunteering:** Graphic design, website updates, social media storytelling, and content writing.\n\n"
                f"Click below to navigate to the volunteer registration form on our **Get Involved** page."
            )
            actions.append({"action": "navigate", "targetPage": "get-involved"})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 14. Headquarters, Office Address & Locations
        if any(w in q for w in ['where', 'location', 'locations', 'address', 'office', 'headquarters', 'bithoor', 'kanpur', 'varanasi', 'kashi', 'prayagraj', 'allahabad', 'bundelkhand', 'visit']):
            content = (
                f"{greeting_prefix}### Karunam Project Locations & Headquarters\n\n"
                f"**Central Headquarters:**\n"
                f"📍 **A No-403P No-49 B-50, Dallapurwa Hindupur, Bithoor, Kanpur, Uttar Pradesh 209217, India**\n"
                f"- Facilities: Central Annakshetra Community Kitchen, Women Artisan Training Lab, and Youth Helpline Response Cell.\n"
                f"- Visiting Hours: Monday through Saturday, 9:00 AM – 6:30 PM IST.\n\n"
                f"**Regional Outreach Chapters:**\n"
                f"1. **Varanasi (Kashi):** IIT BHU Chapter conducting ghats night hunger relief and campus stress reduction camps.\n"
                f"2. **Prayagraj (Allahabad):** MNNIT Alumni Center running competitive exam stress counseling and digital labs.\n"
                f"3. **Rural Bundelkhand & Unnao:** Mobile healthcare, nutrition vans, and winter blanket drives."
            )
            actions.append({"action": "navigate", "targetPage": "about", "subTab": "locations"})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 15. Active Crowdfunding Campaigns
        if any(w in q for w in ['campaign', 'campaigns', 'crowdfunding', 'target', 'raised', 'goals']):
            camp_res = execute_tool('get_active_campaigns', {})
            tools_run.append({'name': 'get_active_campaigns', 'args': {}, 'result': camp_res})
            content = (
                f"{greeting_prefix}### Active Karunam Crowdfunding Campaigns\n\n"
                f"Here are our live on-ground initiatives requiring community funding:\n\n"
                f"1. **Daily Annakshetra (Feed 500 Homeless Daily):**\n"
                f"   - Goal: ₹5,00,000 | **Raised: ₹4,18,500** (84% funded, 642 donors)\n"
                f"   - Impact: ₹500 sponsors wholesome hot meals for 10 destitute people.\n\n"
                f"2. **Mission Sheet-Rahat (Winter Blankets Drive 2026):**\n"
                f"   - Goal: ₹3,50,000 | **Raised: ₹2,89,400** (83% funded, 418 donors)\n"
                f"   - Impact: ₹1,200 delivers 3 heavy thermal blankets and winter sets.\n\n"
                f"3. **Youth Suicide Prevention & Free Therapy Clinic:**\n"
                f"   - Goal: ₹4,00,000 | **Raised: ₹3,12,000** (78% funded, 389 donors)\n"
                f"   - Impact: ₹2,500 funds 5 full one-on-one professional therapy sessions.\n\n"
                f"All contributions qualify for **50% tax exemption under Section 80G**."
            )
            actions.append({"action": "open_donate"})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 16. Contact Details & Helplines
        if any(w in q for w in ['contact', 'phone', 'email', 'number', 'reach', 'call', 'helpline', 'hours', 'timing', 'timings']):
            content = (
                f"{greeting_prefix}### Contact Karunam Welfare Foundation\n\n"
                f"- 📞 **General Office Phone:** [+91 76077 70942](tel:+917607770942)\n"
                f"- 🚨 **24/7 Youth Emergency Helpline:** [+91 76077 70942](tel:+917607770942)\n"
                f"- ✉️ **General Inquiries:** contact@karunamfoundation.org\n"
                f"- ✉️ **Counseling Support:** support@karunamfoundation.org\n"
                f"- 💬 **WhatsApp Direct:** [wa.me/917607770942](https://wa.me/917607770942)\n"
                f"- 🕒 **Office Timings:** Monday through Saturday, 9:00 AM – 6:30 PM IST\n"
                f"- 📍 **Address:** A No-403P No-49 B-50, Dallapurwa Hindupur, Bithoor, Kanpur 209217"
            )
            actions.append({"action": "navigate", "targetPage": "contact"})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 17. Financial Transparency & Fund Utilization
        if any(w in q for w in ['transparency', 'utilization', 'funds', 'expenses', 'salary', 'salaries', 'audit', 'where does my money go']):
            content = (
                f"{greeting_prefix}### Institutional Transparency & Fund Utilization\n\n"
                f"Karunam Welfare Foundation was founded on strict ethical governance:\n\n"
                f"- **Over 88% Direct Ground Deployment:** More than 88% of every donated rupee directly funds meal procurement, winter blankets, therapy sessions, and educational study kits.\n"
                f"- **Under 12% Administrative Overhead:** Kept to the minimum necessary for statutory audits, banking fees, and logistics.\n"
                f"- **₹0 Founder Salaries:** Founders take zero compensation to ensure maximum resource impact.\n"
                f"- **Audited & Certified:** 80G and 12A registered under the Indian Income Tax Act with verified annual audits."
            )
            actions.append({"action": "navigate", "targetPage": "about", "subTab": "transparency"})
            return {"content": content, "tools": tools_run, "actions": actions}

        # 18. Greetings (Hi / Hello / Namaste)
        if q in ['hi', 'hello', 'hey', 'namaste', 'good morning', 'good afternoon', 'good evening', 'greetings', 'namaskar']:
            if member:
                content = (
                    f"Namaste **{member.name}**! 🙏 Welcome back to Karunam Foundation.\n\n"
                    f"As a valued community member, how can I assist you today? Would you like to:\n"
                    f"- Check upcoming **weekend volunteer drives** in your area\n"
                    f"- Calculate your **Section 80G tax benefit** on a donation\n"
                    f"- Update your **communication preferences**\n"
                    f"- Learn about our **4 Quotients framework**?"
                )
            else:
                content = (
                    f"Namaste! 🙏 Welcome to **Karunam Welfare Foundation**.\n\n"
                    f"I am your Intelligent Community Engagement Manager. Founded by alumni of **IIT BHU** and **MNNIT Allahabad**, we work across food security, youth mental health, and education.\n\n"
                    f"**Here are a few things I can assist you with:**\n"
                    f"1. **80G Tax Exemption:** Calculate how much tax you save on donations.\n"
                    f"2. **Our 4 Quotients:** Physical, Intelligence, Emotional, and Spiritual programs.\n"
                    f"3. **Volunteering:** Join our 950+ active student and citizen volunteers.\n"
                    f"4. **24/7 Youth Helpline:** Free, confidential counseling support.\n\n"
                    f"What would you like to explore?"
                )
            return {"content": content, "tools": tools_run, "actions": actions}

        # 19. Gratitude / Thank you
        if any(w in q for w in ['thank', 'thanks', 'dhanyawad', 'shukriya', 'appreciate']):
            content = (
                f"{greeting_prefix}You are most welcome! 🙏\n\n"
                f"At Karunam, our motto is **'Compassion in Action'** — every smile brought and every life touched is possible only because of caring people like you.\n\n"
                f"Please let me know if you need any other information regarding our programs, tax deductions, or volunteering opportunities."
            )
            return {"content": content, "tools": tools_run, "actions": actions}

        # 20. Refuse unrelated topics and ask for a practical, domain-specific next step
        unrelated_markers = (
            'weather', 'stock', 'cricket match', 'write code', 'code in',
            'recipe', 'movie', 'politics', 'president', 'prime minister'
        )
        if any(marker in q for marker in unrelated_markers):
            content = (
                "I can help with Karunam Foundation services, youth emotional support, "
                "volunteering, donations, and educational programs. "
                "For your question, please choose what you need help with: "
                "a counseling session, information about a program, a donation, or volunteering."
            )
            return {"content": content, "tools": tools_run, "actions": actions}

        # 21. Dynamic Synthesis from Matched RAG Chunks (For any other question)
        if rag_chunks:
            top_chunk = rag_chunks[0]
            second_chunk = rag_chunks[1] if len(rag_chunks) > 1 else None
            
            content = (
                f"{greeting_prefix}### {top_chunk['title']}\n\n"
                f"{top_chunk['content']}\n\n"
            )
            if second_chunk and second_chunk['id'] != top_chunk['id']:
                content += f"**Additional Context ({second_chunk['title']}):**\n{second_chunk['content']}\n\n"

            content += (
                f"**Need more details?** You can ask about our **80G tax receipts**, **volunteer drives**, "
                f"or connect with our **24/7 Youth Helpline** at `+91 76077 70942`."
            )
            return {"content": content, "tools": tools_run, "actions": actions}

        # Default fallback if no RAG chunks matched
        content = (
            f"{greeting_prefix}**Karunam Welfare Foundation — Compassion in Action**\n\n"
            f"Founded in 2024 by alumni of **IIT BHU (Varanasi)** and **MNNIT Allahabad**, Karunam operates across four pillars (Physical, Intelligence, Emotional, and Spiritual Quotients).\n\n"
            f"All donations qualify for a **50% tax deduction under Section 80G** of the Indian Income Tax Act. For immediate youth counseling support, our 24/7 helpline is available at **+91 76077 70942**."
        )
        return {"content": content, "tools": tools_run, "actions": actions}

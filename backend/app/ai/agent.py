"""Karunam AI conversation orchestration and verified foundation context."""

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
You are Karunam AI, a helpful conversational assistant for Karunam Welfare Foundation.
Be compassionate, clear, respectful, and conversational. Answer in the language used by
the user, including English or Hindi. Respond to greetings naturally and answer general
knowledge questions helpfully; do not limit answers to foundation topics.

For Karunam-specific questions, use only facts in the relevant knowledge supplied below
or facts returned by an approved tool. If the information is missing or uncertain, say so
and suggest contacting the Foundation rather than guessing. Never invent Foundation
statistics, people, registration details, donation channels, events, or services.

Explain general concepts such as the four classical Yogas accurately, and distinguish
general information from Foundation programs. For tax, legal, medical, and financial
topics, provide general information rather than individualized professional advice and
recommend a qualified professional for decisions or current rules. Do not diagnose or
promise outcomes. For signs of immediate danger or self-harm, respond with empathy,
encourage contacting local emergency services or a trusted person, and share a Foundation
helpline only when it is present in the verified context below.

Use approved tools when a current Foundation lookup, calculation, or user-requested
website action is genuinely needed. Never submit enquiries or change member data without
the user's explicit request and required details.
For assistance requests, ask concise follow-up questions for missing name, category,
location, and description. Before calling create_assistance_request, summarize the
request and obtain explicit confirmation from the user. Set confirmation=true only
after that confirmation. Never invent eligibility rules or government schemes.

Member Context:
{member_context}

Verified Foundation Knowledge (use only when relevant):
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

        messages = []
        recent_messages = (
            session.messages
            .filter(AIChatMessage.id != db_user_msg.id)
            .order_by(AIChatMessage.created_at.desc())
            .limit(5)
            .all()
        )
        recent_messages.reverse()
        for chat_message in recent_messages:
            messages.append({
                "role": "assistant" if chat_message.sender == "assistant" else "user",
                "content": chat_message.content
            })
        messages.append({"role": "user", "content": user_message_clean})

        final_content = ""
        executed_tools = []
        ui_actions = []
        provider_status = "request_started"
        llm_response = None
        logger.info(
            "AI provider request request_id=%s provider=%s model=%s "
            "message_count=%d context_included=%s chunk_ids=%s",
            diagnostic_id or "untracked",
            self.provider.__class__.__name__,
            getattr(self.provider, "model_name", "unknown"),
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
        except Exception as error:
            logger.error(
                "AI provider request failed request_id=%s exception_type=%s",
                diagnostic_id or "untracked",
                type(error).__name__
            )

        if llm_response and (llm_response.content or llm_response.tool_calls):
            provider_status = "response_received"
        else:
            provider_status = "no_response"
            logger.error(
                "AI provider returned no response request_id=%s provider=%s",
                diagnostic_id or "untracked",
                self.provider.__class__.__name__
            )
            db.session.delete(db_user_msg)
            db.session.commit()
            raise AIProviderUnavailable(category="empty_response")

        if llm_response and (llm_response.content or llm_response.tool_calls):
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
                        tools=TOOL_DEFINITIONS,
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
            'provider': 'Google Gemini',
            'provider_status': provider_status,
            'provider_metadata': {
                'provider': 'google_gemini',
                'model': llm_response.model_used
            }
        }

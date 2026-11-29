"""
Unit & Integration Tests for Karunam AI & Community Engagement Manager
Tests:
- RAG retrieval accuracy and citations
- Approved function calling tool execution
- AI Chat endpoints and crisis intervention triggers
- Community member registration, recognition, and preferences
- AI Enquiry management and routing
- Admin AI intelligence & analytics endpoints
"""

import sys
import unittest
from pathlib import Path
from unittest.mock import patch

backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app import create_app
from app.extensions import db
from app.models.models import CommunityMember, AIEnquiry, AdminUser, AIChatSession, AIChatMessage
from app.ai.rag_knowledge import retrieve_relevant_knowledge
from app.ai.llm_provider import GeminiProvider, LLMProviderError, LLMResponse
from app.ai.tools import execute_tool
import app.routes.ai_routes as ai_routes


class StubGeminiProvider:
    def generate(self, messages, system_prompt=None, tools=None, temperature=0.7, request_id=None):
        query = messages[-1]['content']
        answer = f"Gemini test answer: {query}"
        if 'suicidal' in query.lower() or 'panic attack' in query.lower():
            answer = "I am sorry you are going through this. Please call +91 76077 70942."
        return LLMResponse(answer, model_used='gemini-test-model')


class KarunamAITestCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.app.config['TESTING'] = True
        self.client = self.app.test_client()
        self.provider_patch = patch.object(ai_routes.engine, 'provider', StubGeminiProvider())
        self.provider_patch.start()
        self.addCleanup(self.provider_patch.stop)

    def test_01_rag_knowledge_retrieval(self):
        # Test 80G retrieval
        chunks = retrieve_relevant_knowledge("Can I get 80G tax exemption receipt for donation?", top_k=2)
        self.assertTrue(len(chunks) > 0)
        found_80g = any("80G" in c["title"] or "80g" in c["id"] for c in chunks)
        self.assertTrue(found_80g)

        # Test founders retrieval
        chunks_founders = retrieve_relevant_knowledge("Who founded Karunam? Alumni of IIT BHU?", top_k=2)
        found_founders = any("IIT BHU" in c["content"] for c in chunks_founders)
        self.assertTrue(found_founders)

        retreat_chunks = retrieve_relevant_knowledge(
            "Tell me about reflective retreats in serene campuses.",
            top_k=3
        )
        self.assertEqual(retreat_chunks[0]["id"], "sq_mindfulness_and_values")

    def test_01a_unrelated_queries_do_not_receive_arbitrary_chunks(self):
        queries = [
            "What is artificial intelligence?",
            "Explain the difference between machine learning and deep learning.",
            "What is the capital of Japan?",
            "Explain how a binary search algorithm works.",
            "What are the advantages of cloud computing?",
        ]
        for query in queries:
            with self.subTest(query=query):
                self.assertEqual(retrieve_relevant_knowledge(query), [])

    def test_02_approved_tools_execution(self):
        # 1. calculate_80g_tax_benefit
        tax_res = execute_tool("calculate_80g_tax_benefit", {"donation_amount": 10000, "tax_bracket_percentage": 30})
        self.assertTrue(tax_res["success"])
        self.assertEqual(tax_res["eligibleDeductionAmount"], 5000.0)
        self.assertEqual(tax_res["estimatedTaxSaved"], 1500.0)

        # 2. get_active_campaigns
        with self.app.app_context():
            camp_res = execute_tool("get_active_campaigns", {})
            self.assertTrue(camp_res["success"])
            self.assertGreaterEqual(len(camp_res["campaigns"]), 1)

        # 3. get_volunteer_opportunities
        vol_res = execute_tool("get_volunteer_opportunities", {"city": "Kanpur"})
        self.assertTrue(vol_res["success"])
        self.assertGreaterEqual(len(vol_res["opportunities"]), 1)

    def test_03_ai_chat_flow(self):
        # Tax query through Chat API
        res = self.client.post('/api/ai/chat', json={
            'message': 'How much tax can I save under 80G if I donate 10000 rupees?',
            'sessionToken': 'test_sess_001'
        })
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        self.assertIn("80G", data['content'])
        self.assertTrue(len(data['citations']) > 0)

        founder_res = self.client.post('/api/ai/chat', json={
            'message': 'Who founded this foundation?',
            'sessionToken': 'test_sess_001'
        })
        founder_data = founder_res.get_json()
        self.assertIn("Who founded this foundation?", founder_data['content'])
        self.assertNotIn("eligible 80G Deduction", founder_data['content'])
        self.assertEqual(founder_data['provider_metadata']['provider'], 'google_gemini')
        self.assertEqual(founder_data['provider_metadata']['model'], 'gemini-test-model')

        # Crisis / distress safety intervention test
        crisis_res = self.client.post('/api/ai/chat', json={
            'message': 'I am having a severe panic attack and feeling suicidal, please help me.',
            'sessionToken': 'test_sess_002'
        })
        self.assertEqual(crisis_res.status_code, 200)
        crisis_data = crisis_res.get_json()
        self.assertIn("76077 70942", crisis_data['content'])

    def test_03a_ai_diagnostics_log_metadata_without_query_text(self):
        private_marker = "do-not-log-user-message"
        with self.assertLogs(level='INFO') as captured:
            response = self.client.post('/api/ai/chat', json={
                'message': f'How do 80G tax deductions work? {private_marker}'
            })

        self.assertEqual(response.status_code, 200)
        log_output = '\n'.join(captured.output)
        self.assertIn('query_received=True', log_output)
        self.assertIn('chunk_count=', log_output)
        self.assertIn('tax_80g_donations', log_output)
        self.assertIn('context_included=True', log_output)
        self.assertIn('provider_status=response_received', log_output)
        self.assertNotIn(private_marker, log_output)

    def test_03b_each_provider_call_receives_current_query(self):
        queries = [
            "Hare Krishna!",
            "What is Section 80G?",
            "How can I volunteer for Karunam Foundation?",
            "Explain the four Yogas.",
            "What is the purpose of meditation?",
            "Can you explain the difference between Karma Yoga and Bhakti Yoga?",
            "Tell me something about artificial intelligence.",
            "Explain the importance of education in society.",
            "Why do those ideas differ?",
        ]

        class RecordingProvider:
            def __init__(self):
                self.latest_queries = []
                self.conversation_messages = []

            def generate(self, messages, system_prompt=None, tools=None, temperature=0.7, request_id=None):
                latest_query = messages[-1]['content']
                self.latest_queries.append(latest_query)
                self.conversation_messages.append(messages)
                return LLMResponse(f"Mock response for: {latest_query}", model_used='gemini-test')

        provider = RecordingProvider()
        with patch.object(ai_routes.engine, 'provider', provider):
            responses = [
                self.client.post('/api/ai/chat', json={
                    'message': query,
                    'sessionToken': 'current-query-test'
                })
                for query in queries
            ]

        self.assertEqual(provider.latest_queries, queries)
        self.assertTrue(all(response.status_code == 200 for response in responses))
        contents = [response.get_json()['content'] for response in responses]
        self.assertEqual(len(set(contents)), len(queries))
        self.assertEqual(provider.conversation_messages[-1][-2]['role'], 'assistant')
        self.assertIn(queries[-2], provider.conversation_messages[-1][-2]['content'])
        self.assertTrue(all(
            response.get_json()['provider_metadata']['model'] == 'gemini-test'
            for response in responses
        ))

    def test_03c_provider_failure_is_not_returned_as_successful_chat(self):
        class UnavailableProvider:
            def generate(self, messages, system_prompt=None, tools=None, temperature=0.7, request_id=None):
                return None

        with patch.object(ai_routes.engine, 'provider', UnavailableProvider()):
            response = self.client.post('/api/ai/chat', json={
                'message': 'What is artificial intelligence?',
                'sessionToken': 'provider-unavailable-test'
            })

        self.assertEqual(response.status_code, 503)
        self.assertFalse(response.get_json()['success'])
        self.assertNotIn('content', response.get_json())
        with self.app.app_context():
            session = AIChatSession.query.filter_by(
                session_token='provider-unavailable-test'
            ).first()
            self.assertEqual(
                AIChatMessage.query.filter_by(
                    session_id=session.id,
                    sender='user'
                ).count(),
                0
            )

    def test_03d_gemini_payload_preserves_history_system_prompt_and_response(self):
        query = "Explain how a binary search algorithm works."
        rag_context = "Relevant Knowledge Base Chunks (RAG): verified test context"
        conversation = [
            {'role': 'user', 'content': 'What is an algorithm?'},
            {'role': 'assistant', 'content': 'A sequence of steps.'},
            {'role': 'user', 'content': query},
        ]

        class FakeResponse:
            status_code = 200

            def json(self):
                return {
                    'candidates': [{
                        'content': {'parts': [{'text': 'Mocked model answer'}]},
                        'finishReason': 'STOP'
                    }]
                }

        provider = GeminiProvider(
            api_key='test-placeholder',
            model_name='gemini-2.5-flash',
            fallback_models=[]
        )
        with patch('app.ai.llm_provider.requests.post', return_value=FakeResponse()) as post:
            result = provider.generate(
                messages=conversation,
                system_prompt=rag_context,
                request_id='gemini-payload-test'
            )

        payload = post.call_args.kwargs['json']
        self.assertEqual(
            [content['role'] for content in payload['contents']],
            ['user', 'model', 'user']
        )
        self.assertEqual(payload['contents'][1]['parts'][0]['text'], 'A sequence of steps.')
        self.assertEqual(payload['systemInstruction']['parts'][0]['text'], rag_context)
        self.assertEqual(payload['generationConfig']['maxOutputTokens'], 2048)
        self.assertEqual(
            post.call_args.args[0],
            'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'
        )
        self.assertEqual(post.call_args.kwargs['params'], {'key': 'test-placeholder'})
        self.assertEqual(result.content, 'Mocked model answer')
        self.assertEqual(result.model_used, 'gemini-2.5-flash')

    def test_03d1_gemini_tool_calls_and_results_use_native_content_parts(self):
        class FakeResponse:
            status_code = 200

            def json(self):
                return {
                    'candidates': [{
                        'content': {'parts': [{
                            'functionCall': {
                                'name': 'get_volunteer_opportunities',
                                'args': {'city': 'Kanpur'}
                            },
                            'thoughtSignature': 'signature-from-gemini',
                        }]},
                        'finishReason': 'STOP'
                    }]
                }

        provider = GeminiProvider(
            api_key='test-placeholder',
            model_name='gemini-2.5-flash',
            fallback_models=[]
        )
        tool_definitions = [{
            'type': 'function',
            'function': {
                'name': 'get_volunteer_opportunities',
                'description': 'Find volunteer roles.',
                'parameters': {
                    'type': 'object',
                    'properties': {'city': {'type': 'string'}},
                },
            },
        }]
        with patch('app.ai.llm_provider.requests.post', return_value=FakeResponse()) as post:
            result = provider.generate(
                messages=[{'role': 'user', 'content': 'Volunteer in Kanpur'}],
                tools=tool_definitions
            )

        declaration = post.call_args.kwargs['json']['tools'][0]['functionDeclarations'][0]
        self.assertEqual(declaration['parameters']['type'], 'OBJECT')
        self.assertEqual(result.tool_calls[0]['function']['name'], 'get_volunteer_opportunities')
        self.assertEqual(result.tool_calls[0]['function']['arguments'], {'city': 'Kanpur'})
        self.assertEqual(
            result.tool_calls[0]['thought_signature'],
            'signature-from-gemini'
        )

        follow_up_payload = provider._build_payload([
            {
                'role': 'assistant',
                'tool_calls': result.tool_calls,
            },
            {
                'role': 'tool',
                'name': 'get_volunteer_opportunities',
                'content': '{"success": true, "opportunities": []}',
            },
        ], None, tool_definitions, 0.4)
        self.assertEqual(
            follow_up_payload['contents'][0]['parts'][0]['functionCall']['args'],
            {'city': 'Kanpur'}
        )
        self.assertEqual(
            follow_up_payload['contents'][0]['parts'][0]['thoughtSignature'],
            'signature-from-gemini'
        )
        self.assertEqual(
            follow_up_payload['contents'][1]['parts'][0]['functionResponse']['response']['success'],
            True
        )

    def test_03e_gemini_falls_back_when_model_is_unavailable_or_transiently_failing(self):
        class ErrorResponse:
            def __init__(self, status_code, data=None):
                self.status_code = status_code
                self.data = data or {}

            def json(self):
                return self.data

        class SuccessResponse:
            status_code = 200

            def json(self):
                return {
                    'candidates': [{
                        'content': {'parts': [{'text': 'Fallback model answer'}]},
                        'finishReason': 'STOP'
                    }]
                }

        provider = GeminiProvider(
            api_key='test-placeholder',
            model_name='retired-model',
            fallback_models=['gemini-3.5-flash-lite']
        )
        for status_code in (404, 429, 503):
            with self.subTest(status_code=status_code):
                with patch(
                    'app.ai.llm_provider.requests.post',
                    side_effect=[ErrorResponse(status_code), SuccessResponse()]
                ) as post:
                    result = provider.generate(
                        messages=[{'role': 'user', 'content': 'Please help'}],
                        request_id=f'gemini-fallback-{status_code}'
                    )

                self.assertEqual(post.call_count, 2)
                self.assertIn('retired-model:generateContent', post.call_args_list[0].args[0])
                self.assertIn('gemini-3.5-flash-lite:generateContent', post.call_args_list[1].args[0])
                self.assertEqual(result.model_used, 'gemini-3.5-flash-lite')
                self.assertEqual(result.content, 'Fallback model answer')

    def test_03e1_gemini_provider_errors_are_not_retried(self):
        class ErrorResponse:
            def __init__(self, status_code):
                self.status_code = status_code

            def json(self):
                return {'error': {'message': 'private-provider-error'}}

        provider = GeminiProvider(
            api_key='test-placeholder',
            model_name='gemini-2.5-flash',
            fallback_models=['gemini-3.5-flash-lite']
        )
        for status_code in (401, 403, 500):
            with self.subTest(status_code=status_code):
                with patch(
                    'app.ai.llm_provider.requests.post',
                    return_value=ErrorResponse(status_code)
                ) as post:
                    with self.assertRaises(LLMProviderError) as raised:
                        provider.generate(
                            messages=[{'role': 'user', 'content': 'Please help'}],
                            request_id=f'gemini-http-{status_code}'
                        )

                self.assertEqual(raised.exception.status_code, status_code)
                self.assertEqual(post.call_count, 1)

    def test_03f_chat_endpoint_maps_provider_status_without_exposing_details(self):
        class FailingProvider:
            def __init__(self, status_code):
                self.status_code = status_code

            def generate(self, messages, system_prompt=None, tools=None, temperature=0.7, request_id=None):
                raise LLMProviderError(self.status_code, 'private-provider-error')

        for status_code in (401, 403, 429, 500, 503):
            with self.subTest(status_code=status_code):
                with patch.object(ai_routes.engine, 'provider', FailingProvider(status_code)):
                    response = self.client.post('/api/ai/chat', json={
                        'message': 'What is artificial intelligence?',
                        'sessionToken': f'provider-error-{status_code}'
                    })

                self.assertEqual(response.status_code, status_code)
                self.assertNotIn('private-provider-error', response.get_data(as_text=True))
                self.assertFalse(response.get_json()['success'])
                self.assertNotIn('content', response.get_json())

    def test_04_community_member_auth_and_recognition(self):
        # New member registration
        import time
        unique_email = f"donor_{int(time.time() * 1000)}@alumni.org"
        reg_payload = {
            'email': unique_email,
            'name': 'Rahul Verma',
            'phone': '9876543210',
            'city': 'Kanpur',
            'interests': ['Annakshetra & Hunger Relief', 'Youth Mental Health']
        }
        reg_res = self.client.post('/api/community/auth', json=reg_payload)
        self.assertEqual(reg_res.status_code, 201)
        reg_data = reg_res.get_json()
        self.assertFalse(reg_data['isReturning'])
        token = reg_data['token']

        # Returning member authentication
        login_res = self.client.post('/api/community/auth', json={'email': unique_email})
        self.assertEqual(login_res.status_code, 200)
        login_data = login_res.get_json()
        self.assertTrue(login_data['isReturning'])
        self.assertEqual(login_data['member']['name'], 'Rahul Verma')

        # Returning member recognized in AI chat
        chat_res = self.client.post('/api/ai/chat', json={
            'message': 'Hello, what volunteer work is happening this weekend?',
            'memberEmail': unique_email
        })
        self.assertEqual(chat_res.status_code, 200)
        chat_data = chat_res.get_json()
        self.assertIsNotNone(chat_data.get('member'))
        self.assertEqual(chat_data['member']['email'], unique_email)

    def test_05_community_profile_update_and_unsubscribe(self):
        with self.app.app_context():
            member = CommunityMember.query.filter_by(email="pooja.verma@example.com").first()
            self.assertIsNotNone(member)

        # Update preferences
        update_res = self.client.put('/api/community/profile', json={
            'email': 'pooja.verma@example.com',
            'city': 'Varanasi',
            'newsletterOptIn': False,
            'eventAlertsOptIn': True
        })
        self.assertEqual(update_res.status_code, 200)
        updated_member = update_res.get_json()['member']
        self.assertEqual(updated_member['city'], 'Varanasi')
        self.assertFalse(updated_member['newsletter_opt_in'])

        # Unsubscribe endpoint
        unsub_res = self.client.post('/api/community/unsubscribe', json={'email': 'pooja.verma@example.com'})
        self.assertEqual(unsub_res.status_code, 200)

    def test_06_ai_enquiry_creation_and_admin_routing(self):
        # Submit enquiry
        eq_payload = {
            'name': 'Dr. Alok Gupta',
            'email': 'alok.gupta@hospital.org',
            'phone': '9845012345',
            'category': 'CSR & Institutional',
            'urgency': 'high',
            'message': 'We want to sponsor the Bithoor Women Artisan Center.'
        }
        eq_res = self.client.post('/api/ai/enquire', json=eq_payload)
        self.assertEqual(eq_res.status_code, 201)
        eq_data = eq_res.get_json()
        self.assertTrue(eq_data['success'])
        self.assertEqual(eq_data['assignedRole'], 'superadmin')

        # Admin login & view enquiries
        login_res = self.client.post('/api/admin/login', json={
            'username': 'admin',
            'password': 'change-me-now'
        })
        token = login_res.get_json()['token']
        headers = {'Authorization': f'Bearer {token}'}

        admin_eq_res = self.client.get('/api/admin/enquiries', headers=headers)
        self.assertEqual(admin_eq_res.status_code, 200)
        enquiries = admin_eq_res.get_json()['enquiries']
        self.assertGreaterEqual(len(enquiries), 1)

        # Patch enquiry
        enquiry_id = enquiries[0]['id']
        patch_res = self.client.patch(f'/api/admin/enquiries/{enquiry_id}', headers=headers, json={
            'status': 'resolved',
            'admin_reply': 'Shared CSR partnership pack and audit certificates.'
        })
        self.assertEqual(patch_res.status_code, 200)
        self.assertEqual(patch_res.get_json()['enquiry']['status'], 'resolved')

    def test_07_admin_ai_analytics_and_members(self):
        login_res = self.client.post('/api/admin/login', json={
            'username': 'admin',
            'password': 'change-me-now'
        })
        token = login_res.get_json()['token']
        headers = {'Authorization': f'Bearer {token}'}

        # Check AI Analytics
        analytics_res = self.client.get('/api/admin/ai-analytics', headers=headers)
        self.assertEqual(analytics_res.status_code, 200)
        analytics = analytics_res.get_json()['analytics']
        self.assertIn('totalEnquiries', analytics)
        self.assertIn('categoryBreakdown', analytics)
        self.assertIn('frequentlyAskedTopics', analytics)

        # Check Community Members list
        members_res = self.client.get('/api/admin/members', headers=headers)
        self.assertEqual(members_res.status_code, 200)
        members = members_res.get_json()['members']
        self.assertGreaterEqual(len(members), 1)

if __name__ == '__main__':
    unittest.main()

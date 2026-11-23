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
from app.ai.llm_provider import LLMProviderError, LLMResponse, OpenRouterProvider
from app.ai.tools import execute_tool
import app.routes.ai_routes as ai_routes

class KarunamAITestCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.app.config['TESTING'] = True
        self.client = self.app.test_client()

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
        self.assertIn("IIT BHU", founder_data['content'])
        self.assertNotIn("eligible 80G Deduction", founder_data['content'])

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
        self.assertIn('provider_status=not_requested', log_output)
        self.assertNotIn(private_marker, log_output)

    def test_03b_each_provider_call_receives_current_query(self):
        queries = [
            "What is artificial intelligence?",
            "Explain the difference between machine learning and deep learning.",
            "What is the capital of Japan?",
            "Explain how a binary search algorithm works.",
            "What are the advantages of cloud computing?",
            "What is artificial intelligence?",
        ]

        class RecordingProvider:
            def __init__(self):
                self.latest_queries = []

            def generate(self, messages, system_prompt=None, tools=None, temperature=0.7, request_id=None):
                latest_query = messages[-1]['content']
                self.latest_queries.append(latest_query)
                return LLMResponse(f"Mock response for: {latest_query}")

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
        self.assertNotEqual(contents[0], contents[1])
        self.assertEqual(contents[0], contents[-1])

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

    def test_03d_openrouter_payload_preserves_prompt_history_and_extracts_response(self):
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
                    'model': 'test/free',
                    'choices': [{
                        'message': {'content': 'Mocked model answer', 'tool_calls': []},
                        'finish_reason': 'stop'
                    }]
                }

        provider = OpenRouterProvider(api_key='test-placeholder')
        with self.assertLogs('app.ai.llm_provider', level='INFO') as captured:
            with patch('app.ai.llm_provider.requests.post', return_value=FakeResponse()) as post:
                result = provider.generate(
                    messages=conversation,
                    system_prompt=rag_context,
                    request_id='openrouter-payload-test'
                )

        payload = post.call_args.kwargs['json']
        self.assertEqual(payload['model'], 'openrouter/free')
        self.assertNotIn('models', payload)
        self.assertNotIn('route', payload)
        self.assertEqual(payload['messages'][0], {'role': 'system', 'content': rag_context})
        self.assertEqual(payload['messages'][1:], conversation)
        self.assertEqual(post.call_args.args[0], 'https://openrouter.ai/api/v1/chat/completions')
        self.assertEqual(
            post.call_args.kwargs['headers']['Authorization'],
            'Bearer test-placeholder'
        )
        self.assertEqual(result.content, 'Mocked model answer')
        self.assertEqual(result.model_used, 'test/free')
        log_output = '\n'.join(captured.output)
        self.assertNotIn('test-placeholder', log_output)
        self.assertNotIn(query, log_output)

    def test_03e_openrouter_provider_status_errors_are_not_retried(self):
        class ErrorResponse:
            def __init__(self, status_code):
                self.status_code = status_code

        provider = OpenRouterProvider(api_key='test-placeholder')
        for status_code in (401, 402, 429, 500, 503):
            with self.subTest(status_code=status_code):
                with patch(
                    'app.ai.llm_provider.requests.post',
                    return_value=ErrorResponse(status_code)
                ) as post:
                    with self.assertRaises(LLMProviderError) as raised:
                        provider.generate(
                            messages=[{'role': 'user', 'content': 'Please help'}],
                            request_id=f'openrouter-http-{status_code}'
                        )

                self.assertEqual(raised.exception.status_code, status_code)
                self.assertEqual(post.call_count, 1)

    def test_03f_chat_endpoint_maps_provider_status_without_exposing_details(self):
        class FailingProvider:
            def __init__(self, status_code):
                self.status_code = status_code

            def generate(self, messages, system_prompt=None, tools=None, temperature=0.7, request_id=None):
                raise LLMProviderError(self.status_code, 'private-provider-error')

        for status_code in (401, 402, 429, 500, 503):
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

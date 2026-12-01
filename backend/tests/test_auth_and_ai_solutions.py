"""
End-to-End Authentication, Password Persistence & Protected AI Solutions Tests
Covers all 12 required scenarios plus password reset and role validation.
"""

import io
import sys
import time
import unittest
from pathlib import Path

backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app import create_app
from app.extensions import db
from app.models.models import User, PasswordReset, RevokedToken


class AuthAndAISolutionsTestCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.app.config['TESTING'] = True
        self.client = self.app.test_client()
        self.unique_suffix = str(int(time.time() * 1000000))
        self.test_email = f"Test.User.{self.unique_suffix}@Example.COM"
        self.normalized_email = self.test_email.lower()
        self.password = "KarunamPass123"

    def test_full_auth_lifecycle_and_protected_ai_solutions(self):
        # TEST 7: Mismatched passwords rejected
        mismatch_res = self.client.post('/api/auth/register', json={
            'fullName': 'Mismatch User',
            'email': f"mismatch_{self.unique_suffix}@example.com",
            'password': self.password,
            'confirmPassword': 'DifferentPass123',
        })
        self.assertEqual(mismatch_res.status_code, 400)
        self.assertFalse(mismatch_res.get_json()['success'])

        # Weak password rejected
        weak_res = self.client.post('/api/auth/register', json={
            'fullName': 'Weak User',
            'email': f"weak_{self.unique_suffix}@example.com",
            'password': 'weak',
            'confirmPassword': 'weak',
        })
        self.assertEqual(weak_res.status_code, 400)

        # Privilege escalation role rejected
        admin_role_res = self.client.post('/api/auth/register', json={
            'fullName': 'Escalation Attempt',
            'email': f"esc_{self.unique_suffix}@example.com",
            'role': 'superadmin',
            'password': self.password,
            'confirmPassword': self.password,
        })
        self.assertEqual(admin_role_res.status_code, 400)

        # TEST 1: Register new user with password & valid role
        reg_res = self.client.post('/api/auth/register', json={
            'fullName': 'Ananya Verma',
            'email': self.test_email,
            'phone': '9876501234',
            'role': 'volunteer',
            'password': self.password,
            'confirmPassword': self.password,
        })
        self.assertEqual(reg_res.status_code, 201)
        reg_data = reg_res.get_json()
        self.assertTrue(reg_data['success'])
        self.assertTrue(reg_data.get('token'))
        self.assertEqual(reg_data['user']['email'], self.normalized_email)
        self.assertEqual(reg_data['user']['role'], 'volunteer')
        self.assertNotIn('password_hash', str(reg_data))
        self.assertNotIn(self.password, str(reg_data))

        # TEST 2 & TEST 3: Confirm user exists in DB and only salted hash is stored
        with self.app.app_context():
            db_user = User.query.filter_by(email=self.normalized_email).first()
            self.assertIsNotNone(db_user)
            self.assertEqual(db_user.full_name, 'Ananya Verma')
            self.assertEqual(db_user.role, 'volunteer')
            self.assertTrue(
                db_user.password_hash.startswith('scrypt:')
                or db_user.password_hash.startswith('pbkdf2:')
            )
            self.assertNotEqual(db_user.password_hash, self.password)
            self.assertTrue(db_user.check_password(self.password))

        # TEST 6: Duplicate registration prevented
        dup_res = self.client.post('/api/auth/register', json={
            'fullName': 'Ananya Duplicate',
            'email': self.normalized_email,
            'password': self.password,
            'confirmPassword': self.password,
        })
        self.assertEqual(dup_res.status_code, 409)
        self.assertFalse(dup_res.get_json()['success'])

        # TEST 5: Incorrect password rejected
        bad_login = self.client.post('/api/auth/login', json={
            'email': self.normalized_email,
            'password': 'WrongPassword999',
        })
        self.assertEqual(bad_login.status_code, 401)
        self.assertFalse(bad_login.get_json()['success'])

        # TEST 4: Login using registered email & password
        login_res = self.client.post('/api/auth/login', json={
            'email': self.test_email,  # mixed-case verified against normalized DB email
            'password': self.password,
        })
        self.assertEqual(login_res.status_code, 200)
        login_data = login_res.get_json()
        self.assertTrue(login_data['success'])
        token = login_data['token']
        self.assertNotIn('password_hash', str(login_data))
        headers = {'Authorization': f'Bearer {token}'}

        # TEST 8: Persistence check via /api/auth/me (page refresh)
        me_res = self.client.get('/api/auth/me', headers=headers)
        self.assertEqual(me_res.status_code, 200)
        me_data = me_res.get_json()
        self.assertTrue(me_data['success'])
        self.assertEqual(me_data['user']['email'], self.normalized_email)
        self.assertNotIn('password_hash', str(me_data))

        # TEST 11: Unauthenticated access to protected APIs rejected with 401
        for endpoint in (
            '/api/auth/me',
            '/api/ai-solutions/overview',
            '/api/ai-solutions/assistance',
            '/api/ai-solutions/volunteering',
            '/api/ai-solutions/crisis',
            '/api/ai-solutions/documents',
            '/api/ai-solutions/food',
            '/api/ai-solutions/analytics',
        ):
            unauth = self.client.get(endpoint)
            self.assertEqual(unauth.status_code, 401, f"Expected 401 for {endpoint}")

        # TEST 10: Authenticated access to all 6 protected AI Solutions endpoints succeeds
        for endpoint in (
            '/api/ai-solutions/overview',
            '/api/ai-solutions/assistance',
            '/api/ai-solutions/volunteering',
            '/api/ai-solutions/crisis',
            '/api/ai-solutions/documents',
            '/api/ai-solutions/food',
            '/api/ai-solutions/analytics',
        ):
            authed = self.client.get(endpoint, headers=headers)
            self.assertEqual(authed.status_code, 200, f"Expected 200 for {endpoint}")
            self.assertTrue(authed.get_json()['success'])

        # Submit authenticated AI assistance request & document
        assist_post = self.client.post(
            '/api/ai-solutions/assistance',
            headers=headers,
            json={
                'category': 'Food assistance',
                'city': 'Kanpur',
                'description': 'Urgent emergency meals needed for 4 elderly residents.',
            },
        )
        self.assertEqual(assist_post.status_code, 201)
        self.assertEqual(assist_post.get_json()['request']['urgency'], 'high')

        doc_post = self.client.post(
            '/api/ai-solutions/documents',
            headers=headers,
            data={
                'documentCategory': 'Income / Need Certificate',
                'file': (io.BytesIO(b'%PDF-1.4\nKarunam Test Doc ' + self.unique_suffix.encode()), 'verify.pdf'),
            },
            content_type='multipart/form-data',
        )
        self.assertEqual(doc_post.status_code, 201)

        # TEST 12: Logout revokes token & blocks subsequent protected access
        logout_res = self.client.post('/api/auth/logout', headers=headers)
        self.assertEqual(logout_res.status_code, 200)
        self.assertTrue(logout_res.get_json()['success'])

        post_logout_me = self.client.get('/api/auth/me', headers=headers)
        self.assertEqual(post_logout_me.status_code, 401)
        post_logout_ai = self.client.get('/api/ai-solutions/overview', headers=headers)
        self.assertEqual(post_logout_ai.status_code, 401)

    def test_password_reset_workflow_single_use_and_non_revealing(self):
        email = f"reset_{self.unique_suffix}@example.com"
        reg_res = self.client.post('/api/auth/register', json={
            'fullName': 'Reset Tester',
            'email': email,
            'password': self.password,
            'confirmPassword': self.password,
        })
        self.assertEqual(reg_res.status_code, 201)
        old_token = reg_res.get_json()['token']

        # Request reset for non-existent email returns same safe 200 response
        unknown_req = self.client.post('/api/auth/password-reset/request', json={
            'email': 'nonexistent_person@example.com',
        })
        self.assertEqual(unknown_req.status_code, 200)

        known_req = self.client.post('/api/auth/password-reset/request', json={'email': email})
        self.assertEqual(known_req.status_code, 200)
        self.assertEqual(unknown_req.get_json()['message'], known_req.get_json()['message'])

        with self.app.app_context():
            u = User.query.filter_by(email=email).first()
            reset_row = PasswordReset.query.filter_by(user_id=u.id).first()
            self.assertIsNotNone(reset_row)
            self.assertTrue(reset_row.is_valid())
            reset_token = reset_row.token

        new_password = 'NewKarunamPassword99'
        confirm_res = self.client.post('/api/auth/password-reset/reset', json={
            'token': reset_token,
            'password': new_password,
            'confirmPassword': new_password,
        })
        self.assertEqual(confirm_res.status_code, 200)

        # Token is single-use: second attempt fails
        reuse_res = self.client.post('/api/auth/password-reset/reset', json={
            'token': reset_token,
            'password': new_password,
            'confirmPassword': new_password,
        })
        self.assertEqual(reuse_res.status_code, 400)

        # Old password rejected, new password succeeds
        old_login = self.client.post('/api/auth/login', json={'email': email, 'password': self.password})
        self.assertEqual(old_login.status_code, 401)
        new_login = self.client.post('/api/auth/login', json={'email': email, 'password': new_password})
        self.assertEqual(new_login.status_code, 200)

        # Previous JWT issued before password reset is invalidated
        old_token_check = self.client.get('/api/auth/me', headers={'Authorization': f'Bearer {old_token}'})
        self.assertEqual(old_token_check.status_code, 401)


if __name__ == '__main__':
    unittest.main()

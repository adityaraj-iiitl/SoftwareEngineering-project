import sys
import unittest
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app import create_app
from app.extensions import db

class KarunamApiTestCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.app.config['TESTING'] = True
        self.client = self.app.test_client()

    def test_01_health_check(self):
        res = self.client.get('/api/health')
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data['status'], 'healthy')
        self.assertEqual(data['database'], 'connected')

    def test_02_contact_submission(self):
        # Valid contact message
        payload = {
            'name': 'Aarav Sharma',
            'email': 'aarav@example.com',
            'phone': '9876543210',
            'subject': 'CSR Partnership Inquiry',
            'message': 'We would like to partner with Karunam Foundation for corporate giving.'
        }
        res = self.client.post('/api/contact', json=payload)
        self.assertEqual(res.status_code, 201)
        data = res.get_json()
        self.assertTrue(data['success'])
        self.assertTrue(data['id'].startswith('MSG-'))

        # Validation error test
        invalid_res = self.client.post('/api/contact', json={'name': ''})
        self.assertEqual(invalid_res.status_code, 400)

    def test_03_volunteer_submission(self):
        payload = {
            'name': 'Pooja Verma',
            'email': 'pooja.verma@example.com',
            'phone': '9123456789',
            'city': 'Kanpur',
            'collegeOrOrg': 'IIT Kanpur',
            'interest': 'Hunger relief & community kitchen',
            'availability': 'Weekends',
            'message': 'Excited to volunteer on weekends.'
        }
        res = self.client.post('/api/volunteer', json=payload)
        self.assertEqual(res.status_code, 201)
        data = res.get_json()
        self.assertTrue(data['success'])
        self.assertTrue(data['applicationId'].startswith('VOL-'))

    def test_04_counseling_booking(self):
        # Regular booking
        payload = {
            'name': 'Rohan K.',
            'phone': '9876543210',
            'email': 'rohan@example.com',
            'ageGroup': '18-24 (College/Student)',
            'sessionType': 'Voice Call (Tele-therapy)',
            'preferredTime': 'Evening (5:00 PM - 8:00 PM)',
            'city': 'Varanasi',
            'concern': 'Academic exam stress and anxiety',
            'urgentHelpNeeded': True
        }
        res = self.client.post('/api/counseling/book', json=payload)
        self.assertEqual(res.status_code, 201)
        data = res.get_json()
        self.assertTrue(data['success'])
        self.assertTrue(data['bookingRef'].startswith('CARE-'))
        self.assertTrue(data['isUrgent'])

    def test_05_donation_and_80g_receipt(self):
        payload = {
            'name': 'Dr. Vikram Malhotra',
            'email': 'vikram.m@example.com',
            'phone': '9811122233',
            'panNumber': 'ABCDE1234F',
            'address': 'Civil Lines, Kanpur',
            'cause': 'Daily Annakshetra: Feed 500 Homeless Daily',
            'amount': 5000,
            'frequency': 'one-time',
            'paymentMethod': 'UPI',
            'transactionRef': 'UPI-REF-998877'
        }
        res = self.client.post('/api/donations/receipt', json=payload)
        self.assertEqual(res.status_code, 201)
        data = res.get_json()
        self.assertTrue(data['success'])
        self.assertTrue(data['receiptNo'].startswith('KWF-80G-'))
        self.assertEqual(data['amount'], 5000.0)
        self.assertEqual(data['taxExemptAmount'], 2500.0)

        receipt_no = data['receiptNo']

        # Verify receipt authenticity endpoint
        verify_res = self.client.get(f"/api/donations/verify/{receipt_no}")
        self.assertEqual(verify_res.status_code, 200)
        verify_data = verify_res.get_json()
        self.assertTrue(verify_data['valid'])
        self.assertEqual(verify_data['donorName'], 'Dr. Vikram Malhotra')
        self.assertEqual(verify_data['eligibleExemption'], 2500.0)

        # View printable HTML certificate
        html_res = self.client.get(f"/api/donations/receipt/{receipt_no}/html")
        self.assertEqual(html_res.status_code, 200)
        self.assertIn(b"Certificate of Donation Under Section 80G", html_res.data)
        self.assertIn(b"Dr. Vikram Malhotra", html_res.data)

    def test_06_newsletter(self):
        import time
        unique_email = f"subscriber_{int(time.time() * 1000)}@example.com"
        res = self.client.post('/api/newsletter/subscribe', json={'email': unique_email})
        self.assertEqual(res.status_code, 201)
        # Re-subscribing same email returns already subscribed with 200
        dup_res = self.client.post('/api/newsletter/subscribe', json={'email': unique_email})
        self.assertEqual(dup_res.status_code, 200)

    def test_07_public_data(self):
        camps_res = self.client.get('/api/campaigns')
        self.assertEqual(camps_res.status_code, 200)
        self.assertGreaterEqual(len(camps_res.get_json()), 3)

        metrics_res = self.client.get('/api/impact-metrics')
        self.assertEqual(metrics_res.status_code, 200)
        self.assertGreaterEqual(len(metrics_res.get_json()), 6)

    def test_08_admin_auth_and_management(self):
        # Login
        login_res = self.client.post('/api/admin/login', json={
            'username': 'admin',
            'password': 'change-me-now'
        })
        self.assertEqual(login_res.status_code, 200)
        login_data = login_res.get_json()
        self.assertTrue(login_data['success'])
        token = login_data['token']
        headers = {'Authorization': f"Bearer {token}"}

        # Check me
        me_res = self.client.get('/api/admin/me', headers=headers)
        self.assertEqual(me_res.status_code, 200)

        # Check dashboard stats
        stats_res = self.client.get('/api/admin/dashboard-stats', headers=headers)
        self.assertEqual(stats_res.status_code, 200)
        stats = stats_res.get_json()['stats']
        self.assertGreaterEqual(stats['contacts']['total'], 1)
        self.assertGreaterEqual(stats['volunteers']['total'], 1)
        self.assertGreaterEqual(stats['counseling']['total'], 1)
        self.assertGreaterEqual(stats['donations']['count'], 1)

        # Check CSV export
        export_res = self.client.get('/api/admin/export/donations', headers=headers)
        self.assertEqual(export_res.status_code, 200)
        self.assertIn(b"Receipt No", export_res.data)
        self.assertIn(b"Dr. Vikram Malhotra", export_res.data)

if __name__ == '__main__':
    unittest.main()

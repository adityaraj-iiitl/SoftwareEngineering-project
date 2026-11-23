import unittest

from app import create_app
from app.config import Config
from app.extensions import db
from app.models.models import Mentor
from app.services.mentor_service import rank_mentors


class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    GEMINI_API_KEY = ""


class MentorRecommendationTests(unittest.TestCase):
    def setUp(self):
        self.app = create_app(TestConfig)
        self.client = self.app.test_client()

    def test_three_profiles_rank_differently(self):
        profiles = [
            {
                "branch": "CSE", "year": 2, "career_goal": "Software Engineering Internship",
                "skills": ["C++", "DSA", "JavaScript"], "interests": ["Backend Development"],
                "mentorship_needs": ["Internship Preparation", "Career Planning"],
                "target_industries": ["Software", "IT"], "challenges": [],
            },
            {
                "branch": "CSE", "year": 4, "career_goal": "AI research",
                "skills": ["Python", "Machine Learning", "Statistics"], "interests": ["AI"],
                "mentorship_needs": ["Research Guidance"], "target_industries": ["AI", "Research"],
                "challenges": [],
            },
            {
                "branch": "MCA", "year": 2, "career_goal": "Frontend Developer",
                "skills": ["HTML", "CSS"], "interests": ["Web Development"],
                "mentorship_needs": ["Basic Frontend Learning"], "target_industries": ["Web"],
                "challenges": [],
            },
        ]
        top_ids = []
        with self.app.app_context():
            mentors = Mentor.query.filter_by(is_active=True).all()
            for profile in profiles:
                ranked = rank_mentors(profile, mentors)
                top_ids.append(ranked[0]["mentor"]["id"])
        self.assertGreaterEqual(len(set(top_ids)), 2)

    def test_recommendations_api_returns_top_five(self):
        profile = {
            "branch": "CSE", "year": 2, "career_goal": "Software Engineering Internship",
            "skills": ["C++", "DSA", "JavaScript"], "interests": ["Software Engineering"],
            "mentorship_needs": ["Internship Preparation"], "target_industries": ["IT", "Software"],
        }
        response = self.client.post("/api/recommendations", json={"profile": profile})
        self.assertEqual(response.status_code, 200)
        body = response.get_json()
        self.assertTrue(body["success"])
        self.assertLessEqual(len(body["recommendations"]), 5)


if __name__ == "__main__":
    unittest.main()

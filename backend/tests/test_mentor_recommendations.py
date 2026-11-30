import unittest
from unittest.mock import patch

from app import create_app
from app.ai.llm_provider import LLMProviderError
from app.config import Config
from app.extensions import db
from app.models.models import Mentor
from app.services.mentor_service import rank_mentors
from app.routes import mentor_routes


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

    def test_mentor_listing_and_profile_use_database_records(self):
        response = self.client.get("/api/mentors")
        self.assertEqual(response.status_code, 200)
        mentors = response.get_json()["mentors"]
        self.assertTrue(mentors)

        detail = self.client.get(f"/api/mentors/{mentors[0]['id']}")
        self.assertEqual(detail.status_code, 200)
        self.assertEqual(detail.get_json()["mentor"]["name"], mentors[0]["name"])

    def test_student_profile_submission_persists_structured_profile(self):
        profile = {"name": "Test Student", "skills": ["Python"], "year": 2}
        response = self.client.post(
            "/api/student-profiles",
            json={"profile": profile, "conversation": []},
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.get_json()["profile"], profile)

    def test_production_frontend_cors_preflight_is_allowed(self):
        response = self.client.options(
            "/api/student-profiles",
            headers={
                "Origin": "https://softwareengineering-project.onrender.com",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        )
        self.assertEqual(
            response.headers.get("Access-Control-Allow-Origin"),
            "https://softwareengineering-project.onrender.com",
        )

    def test_gemini_rate_limit_is_returned_as_provider_error(self):
        with patch.object(
            mentor_routes, "generate_gemini_text",
            side_effect=LLMProviderError(429, "rate_limited"),
        ):
            response = self.client.post(
                "/api/mentor-chat",
                json={"message": "I want to find a mentor"},
            )
        self.assertEqual(response.status_code, 429)
        self.assertEqual(response.get_json()["category"], "rate_limited")

    def test_recommendations_fall_back_to_database_ranking_when_gemini_is_limited(self):
        profile = {"skills": ["Python"], "career_goal": "AI research"}
        with patch.object(
            mentor_routes, "sync_mentor_vectors",
            side_effect=LLMProviderError(429, "rate_limited"),
        ):
            response = self.client.post("/api/recommendations", json={"profile": profile})
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.get_json()["recommendations"])


if __name__ == "__main__":
    unittest.main()

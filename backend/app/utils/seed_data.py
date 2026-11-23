import json

from app.extensions import db
from app.models.models import Campaign, ImpactMetric, AdminUser

FOUNDATION_INFO_DATA = {
    "name": "Karunam Welfare Foundation",
    "shortName": "Karunam",
    "hindiName": "करुणाम् वेलफेयर फाउंडेशन",
    "tagline": "Compassion in Action",
    "subTagline": "Bringing smiles and spreading hopes",
    "established": 2024,
    "founders": "Passionate Alumni of IIT BHU (Varanasi) and MNNIT Allahabad",
    "regNo": "Reg. No: 80G / 12A Certified NGO",
    "taxExemption": "Contributions qualify for 50% tax exemption under Section 80G of the Indian Income Tax Act",
    "address": {
        "line1": "A No-403P No-49 B-50, Dallapurwa Hindupur",
        "locality": "Bithoor, Kanpur",
        "state": "Uttar Pradesh",
        "pincode": "209217",
        "country": "India",
        "full": "Karunam Welfare Foundation, A No-403P No-49 B-50, Dallapurwa Hindupur, Bithoor, Kanpur, Uttar Pradesh 209217, India"
    },
    "contact": {
        "phone": "+91 7607770942",
        "displayPhone": "+91 76077 70942",
        "email": "contact@karunamfoundation.org",
        "supportEmail": "support@karunamfoundation.org",
        "hours": "Monday – Saturday: 9:00 AM – 6:30 PM",
        "emergencyHelpline": "24/7 Youth Emotional Support: +91 76077 70942"
    },
    "socialLinks": {
        "facebook": "https://www.facebook.com/profile.php?id=61575919524882",
        "linkedin": "https://www.linkedin.com/company/karunamwelfarefoundation",
        "youtube": "https://www.youtube.com/@KarunamWelfareFoundation",
        "whatsapp": "https://whatsapp.com/channel/0029Vb5SbbpHVvTU0rXlD01A",
        "directWhatsapp": "https://wa.me/917607770942?text=Hello%20Karunam%20Foundation%2C%20I%20would%20like%20to%20support%20your%20mission."
    },
    "donation": {
        "upiId": "kwf964@sbi",
        "razorpayUrl": "https://rzp.io/rzp/KWF-Donate",
        "bank": {
            "accountName": "Karunam Welfare Foundation",
            "bankName": "State Bank of India",
            "branch": "Bithoor Branch, Kanpur",
            "accountNumber": "428910023456",
            "ifscCode": "SBIN0001234",
            "accountType": "Current Account"
        }
    }
}

FAQS_DATA = [
    {
        "question": "Is my donation tax-exempt under Section 80G?",
        "answer": "Yes, 100%. Karunam Welfare Foundation is registered under Section 80G of the Indian Income Tax Act. Every Indian taxpayer who donates is eligible for a 50% tax deduction on their donated amount. An official 80G tax exemption receipt will be emailed immediately after your donation."
    },
    {
        "question": "How can I donate via UPI or Bank Transfer?",
        "answer": "You can pay directly using any UPI app (Google Pay, PhonePe, Paytm, BHIM) to our registered UPI ID: kwf964@sbi. Alternatively, you can use our direct Razorpay link for Cards, Netbanking, and Wallets, or wire funds directly to our State Bank of India current account."
    },
    {
        "question": "Who founded Karunam Welfare Foundation?",
        "answer": "Karunam Welfare Foundation was founded by alumni of IIT BHU (Varanasi) and MNNIT Allahabad. Witnessing the escalating youth stress, depression, suicide rates, alongside acute poverty and unemployment, our founders united to engineer lasting social impact through compassion and institutional transparency."
    },
    {
        "question": "How are the funds utilized?",
        "answer": "Over 88% of all funds are deployed directly into on-ground programs: daily meal procurement, warm blanket distribution, counselor stipends, student educational kits, and vocational equipment. Administrative costs are kept under 12%, ensuring maximum impact for every rupee donated."
    },
    {
        "question": "Can I volunteer with Karunam Foundation?",
        "answer": "Yes! We warmly welcome students, working professionals, counselors, teachers, and compassionate citizens. You can participate in food distribution drives, weekend tutoring, mental health awareness, or virtual digital marketing. Fill out our simple volunteer form under 'Get Involved' to join our community."
    },
    {
        "question": "Where are your project locations located?",
        "answer": "Our head office and primary training facilities are located in Bithoor, Kanpur, Uttar Pradesh (209217). We also operate active chapters and on-ground drives across Varanasi (IIT BHU chapter), Prayagraj (MNNIT chapter), and surrounding rural districts."
    }
]

LOCATIONS_DATA = [
    {
        "city": "Bithoor & Kanpur Nagar",
        "role": "Central Headquarters & Annakshetra Hub",
        "address": "A No-403P No-49 B-50, Dallapurwa Hindupur, Bithoor, Kanpur 209217",
        "activities": ["Central Annakshetra Community Kitchen", "Sewing & Women Artisan Training Lab", "Youth Helpline Response Cell"],
        "coordinates": "26.6139° N, 80.2711° E"
    },
    {
        "city": "Varanasi (Kashi)",
        "role": "IIT BHU Chapter & Student Outreach",
        "address": "Near Lanka & Assi Ghat belt, Varanasi, Uttar Pradesh",
        "activities": ["Ghats Night Hunger Relief Drive", "Campus Stress Reduction Camps", "Underprivileged Child Tutoring"],
        "coordinates": "25.3176° N, 82.9739° E"
    },
    {
        "city": "Prayagraj (Allahabad)",
        "role": "MNNIT Alumni Center & Youth Hub",
        "address": "Teliyarganj & Civil Lines outreach zones, Prayagraj, Uttar Pradesh",
        "activities": ["Competitive Exam Stress Counseling", "Digital Literacy & Coding Centers", "Winter Blanket Distribution"],
        "coordinates": "25.4358° N, 81.8463° E"
    },
    {
        "city": "Rural Bundelkhand & Unnao",
        "role": "Rural Empowerment & Relief Wings",
        "address": "Outreach Village Clusters, UP",
        "activities": ["Mobile Healthcare & Nutrition Vans", "Seasonal Cloth & Blanket Relief", "Farmer Family Welfare Programs"],
        "coordinates": "26.5393° N, 80.4878° E"
    }
]

TESTIMONIALS_DATA = [
    {
        "quote": "During my darkest days preparing for competitive exams in Kanpur, the panic attacks were unbearable. Karunam's counselors listened without judgment. They didn't just counsel me—they saved my life.",
        "author": "Aditya S.",
        "role": "Engineering Student, Kanpur",
        "image": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
    },
    {
        "quote": "Seeing the hunger-relief team arrive every night outside the district hospital brings tears to my eyes. Families of patients who have no money for food receive steaming, clean, healthy meals with dignity.",
        "author": "Dr. R. K. Mishra",
        "role": "Senior Resident Physician, UP",
        "image": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
    },
    {
        "quote": "Joining the skill training center in Bithoor gave me the dignity of earning my first ₹8,000 monthly through artisan stitching. For the first time, I am sending both my daughters to an English-medium school.",
        "author": "Sunita Devi",
        "role": "Artisan & Beneficiary, Bithoor",
        "image": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80"
    }
]

QUOTIENTS_DATA = [
    {
        "id": "physical",
        "shortCode": "PQ",
        "title": "Physical Quotient (PQ)",
        "subtitle": "Nourishment, Health & Winter Protection",
        "color": "from-amber-500 to-orange-600",
        "badgeColor": "bg-amber-100 text-amber-800 border-amber-200",
        "description": "Addressing immediate physical deprivation through consistent, wholesome meal programs, seasonal relief drives, and physical security for vulnerable families.",
        "initiatives": [
            {
                "title": "Feed Poor Initiative",
                "tag": "Hunger Relief",
                "summary": "Providing freshly cooked, nutritious meals to homeless individuals, hospital attendees, and destitute families daily so no one sleeps hungry.",
                "image": "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80",
                "stats": "65,000+ Meals served across Kanpur & Varanasi"
            },
            {
                "title": "Cloth Aid & Winter Relief",
                "tag": "Winter Drive",
                "summary": "Distributing thick woolen blankets, thermal wear, and sweaters to pavement dwellers and rural families battling brutal North Indian winter chills.",
                "image": "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=800&q=80",
                "stats": "8,800+ Blankets & warm clothing kits distributed"
            },
            {
                "title": "Women Economic & Social Upliftment",
                "tag": "Self-Reliance",
                "summary": "Establishing self-help clusters, skill centers for sewing, handloom, and artisan crafts enabling rural women to achieve financial independence.",
                "image": "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80",
                "stats": "2,100+ Women generating independent income"
            }
        ]
    },
    {
        "id": "intelligence",
        "shortCode": "IQ",
        "title": "Intelligence Quotient (IQ)",
        "subtitle": "Value Education & Vocational Skill Training",
        "color": "from-blue-600 to-indigo-700",
        "badgeColor": "bg-blue-100 text-blue-800 border-blue-200",
        "description": "Bridging educational divides with quality tutoring, digital literacy, and job-ready vocational skills tailored for rural and semi-urban youth.",
        "initiatives": [
            {
                "title": "Empowering Education Centers",
                "tag": "Education",
                "summary": "Free after-school learning centers teaching STEM, digital literacy, and English to children from underprivileged backgrounds.",
                "image": "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80",
                "stats": "12,500+ Children supported with study kits & tuition"
            },
            {
                "title": "Skill Training Centres",
                "tag": "Career Skills",
                "summary": "Computer labs, coding bootcamps, and vocational workshops empowering youth with concrete career capabilities that match market demands.",
                "image": "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80",
                "stats": "1,450+ Youth placed in organized sector jobs"
            }
        ]
    },
    {
        "id": "emotional",
        "shortCode": "EQ",
        "title": "Emotional Quotient (EQ)",
        "subtitle": "Mental Wellness, Suicide Prevention & Counseling",
        "color": "from-rose-500 to-pink-600",
        "badgeColor": "bg-rose-100 text-rose-800 border-rose-200",
        "description": "Breaking the stigma around youth mental health, providing free certified counseling, emotional distress helplines, and suicide prevention workshops.",
        "initiatives": [
            {
                "title": "Youth Mental Wellness Programs",
                "tag": "Mental Health",
                "summary": "Recognizing that 1 in 5 young individuals struggle silently with anxiety, severe academic stress, and depression. Campus awareness and peer-support pods.",
                "image": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
                "stats": "40+ College & school awareness drives"
            },
            {
                "title": "Free Professional Counseling Support",
                "tag": "Confidential Care",
                "summary": "Trained clinical psychologists and counselors providing free, 100% confidential one-on-one sessions both in-person and via tele-helpline.",
                "image": "https://images.unsplash.com/photo-1527689368864-3a821dbccc34?auto=format&fit=crop&w=800&q=80",
                "stats": "4,200+ Guided therapeutic sessions conducted"
            }
        ]
    },
    {
        "id": "spiritual",
        "shortCode": "SQ",
        "title": "Spiritual Quotient (SQ)",
        "subtitle": "Moral Grounding, Character & Mindfulness",
        "color": "from-emerald-600 to-teal-700",
        "badgeColor": "bg-emerald-100 text-emerald-800 border-emerald-200",
        "description": "Nurturing inner peace, empathy, character building, and mindfulness practices that help youth stay grounded in today’s hyper-distracted world.",
        "initiatives": [
            {
                "title": "Value-Based Education",
                "tag": "Character Building",
                "summary": "Imparting universal human values—compassion, truthfulness, selfless service, and civic responsibility—to school children and college students.",
                "image": "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
                "stats": "5,000+ Students attended value workshops"
            },
            {
                "title": "Mindfulness Retreats & Meditation",
                "tag": "Inner Peace",
                "summary": "Guided weekend retreats, breathwork camps, and yoga sessions designed to relieve chronic stress, restore focus, and spark purpose in life.",
                "image": "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80",
                "stats": "35+ Retreats conducted in serene natural campuses"
            }
        ]
    }
]

def seed_database():
    """Initializes tables and seeds initial data if not already present."""
    # Seed Impact Metrics
    initial_metrics = [
        {"metric_key": "meals", "label": "Nutritious Meals Served", "value": 65000, "suffix": "+", "icon": "Utensils", "category": "Physical Quotient", "display_order": 1},
        {"metric_key": "students", "label": "Children & Youth Educated", "value": 12500, "suffix": "+", "icon": "GraduationCap", "category": "Intelligence Quotient", "display_order": 2},
        {"metric_key": "counseling", "label": "Mental Health Sessions", "value": 4200, "suffix": "+", "icon": "HeartHandshake", "category": "Emotional Quotient", "display_order": 3},
        {"metric_key": "blankets", "label": "Winter Relief Kits Distributed", "value": 8800, "suffix": "+", "icon": "ShieldAlert", "category": "Physical Quotient", "display_order": 4},
        {"metric_key": "women", "label": "Rural Women Skilled", "value": 2100, "suffix": "+", "icon": "Users", "category": "Social Livelihood", "display_order": 5},
        {"metric_key": "volunteers", "label": "Active Student Volunteers", "value": 950, "suffix": "+", "icon": "Award", "category": "Community", "display_order": 6}
    ]

    for m in initial_metrics:
        if not ImpactMetric.query.filter_by(metric_key=m['metric_key']).first():
            metric_obj = ImpactMetric(
                metric_key=m['metric_key'],
                label=m['label'],
                value=m['value'],
                suffix=m['suffix'],
                icon=m['icon'],
                category=m['category'],
                display_order=m['display_order']
            )
            db.session.add(metric_obj)

    # Seed Campaigns
    initial_campaigns = [
        {
            "slug": "annakshetra",
            "title": "Daily Annakshetra: Feed 500 Homeless Daily",
            "tagline": "No soul in Kanpur & Varanasi should sleep on an empty stomach.",
            "target_amount": 500000.0,
            "raised_amount": 418500.0,
            "donors_count": 642,
            "image_url": "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80",
            "badge": "Urgent Need",
            "impact_text": "₹500 sponsors wholesome hot meals for 10 destitute people."
        },
        {
            "slug": "winter-warmth",
            "title": "Mission Sheet-Rahat: Winter Blankets Drive 2026",
            "tagline": "Protect pavement dwellers and rural elderly against harsh sub-zero cold waves.",
            "target_amount": 350000.0,
            "raised_amount": 289400.0,
            "donors_count": 418,
            "image_url": "https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=800&q=80",
            "badge": "Seasonal Drive",
            "impact_text": "₹1,200 delivers 3 heavy-duty thermal blankets + 3 winter woolen sets."
        },
        {
            "slug": "youth-mental-health",
            "title": "Youth Suicide Prevention & Free Therapy Clinic",
            "tagline": "Save precious young lives facing severe anxiety, academic pressure, and depression.",
            "target_amount": 400000.0,
            "raised_amount": 312000.0,
            "donors_count": 389,
            "image_url": "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=800&q=80",
            "badge": "Life Saving",
            "impact_text": "₹2,500 funds 5 full one-on-one professional therapy sessions."
        }
    ]

    for c in initial_campaigns:
        if not Campaign.query.filter_by(slug=c['slug']).first():
            camp_obj = Campaign(
                slug=c['slug'],
                title=c['title'],
                tagline=c['tagline'],
                target_amount=c['target_amount'],
                raised_amount=c['raised_amount'],
                donors_count=c['donors_count'],
                image_url=c['image_url'],
                badge=c['badge'],
                impact_text=c['impact_text'],
                is_active=True
            )
            db.session.add(camp_obj)

    # Seed SuperAdmin
    from flask import current_app
    admin_email = current_app.config.get('ADMIN_EMAIL', 'admin@karunamfoundation.org')
    admin_pwd = current_app.config.get('ADMIN_PASSWORD') or 'change-me-now'
    admin_name = current_app.config.get('ADMIN_NAME', 'Karunam Administrator')

    existing_admin = AdminUser.query.filter_by(email=admin_email).first()
    if not existing_admin:
        superadmin = AdminUser(
            username='admin',
            email=admin_email,
            full_name=admin_name,
            role='superadmin',
            is_active=True
        )
        superadmin.set_password(admin_pwd)
        db.session.add(superadmin)
    else:
        # Environment configuration is authoritative for local setup and deployment.
        existing_admin.set_password(admin_pwd)

    # Seed Community Events & Follow-ups
    from app.models.models import CommunityEvent, CommunityMember, AIEnquiry
    initial_events = [
        {
            "slug": "annakshetra-weekend-drive-kanpur",
            "title": "Annakshetra Weekend Community Kitchen & Distribution",
            "date_time_text": "Every Saturday & Sunday • 11:30 AM – 3:00 PM IST",
            "location": "Central Annakshetra Kitchen, Dallapurwa, Bithoor, Kanpur",
            "category": "Physical Quotient (PQ)",
            "description": "Join our volunteer crew to pack and distribute wholesome, steaming meals to 500+ needy families and hospital patients.",
            "target_audience": "Volunteers, Donors, Students & Local Citizens",
            "capacity": 40,
            "registered_count": 28
        },
        {
            "slug": "youth-mental-wellness-webinar",
            "title": "Mind Matters: Overcoming Academic Anxiety & Stress",
            "date_time_text": "Next Wednesday • 6:30 PM – 8:00 PM IST (Virtual Zoom)",
            "location": "Online Interactive Webinar (Free for Students)",
            "category": "Emotional Quotient (EQ)",
            "description": "Guided by senior clinical psychologists, this interactive workshop offers actionable coping tools for exam pressure, fear of failure, and burnout.",
            "target_audience": "Students, IIT/JEE Aspirants, Young Professionals",
            "capacity": 200,
            "registered_count": 142
        },
        {
            "slug": "varanasi-ghats-night-hunger-drive",
            "title": "Kashi Ghats Night Hunger Relief & Warmth Mission",
            "date_time_text": "Bi-weekly Friday Night • 8:30 PM – 11:00 PM IST",
            "location": "Assi Ghat to Dashashwamedh Ghat Belt, Varanasi",
            "category": "Physical Quotient (PQ)",
            "description": "Our IIT BHU student chapter distributes hot khichdi, tea, and warm blankets to elderly destitute sadhus and pavement dwellers.",
            "target_audience": "IIT BHU Chapter, Local Youth & Donors",
            "capacity": 30,
            "registered_count": 19
        },
        {
            "slug": "rural-artisan-skill-exhibition",
            "title": "Karunam Women Artisan Craft Showcase & Mentorship",
            "date_time_text": "Upcoming 1st of Next Month • 10:00 AM – 4:00 PM IST",
            "location": "Women Artisan Center, Bithoor Hub, Kanpur",
            "category": "Intelligence Quotient (IQ)",
            "description": "Meet the 40+ rural women who have achieved self-reliance through artisan stitching, handloom weaving, and small-business training.",
            "target_audience": "CSR Leaders, Mentors, Community Patrons",
            "capacity": 60,
            "registered_count": 35
        }
    ]

    for ev in initial_events:
        if not CommunityEvent.query.filter_by(slug=ev['slug']).first():
            ev_obj = CommunityEvent(
                slug=ev['slug'],
                title=ev['title'],
                date_time_text=ev['date_time_text'],
                location=ev['location'],
                category=ev['category'],
                description=ev['description'],
                target_audience=ev['target_audience'],
                registration_open=True,
                capacity=ev['capacity'],
                registered_count=ev['registered_count']
            )
            db.session.add(ev_obj)

    # Seed Sample Community Member (for testing returning member recognition)
    sample_email = "pooja.verma@example.com"
    if not CommunityMember.query.filter_by(email=sample_email).first():
        member = CommunityMember(
            member_ref="MEM-2026-0042",
            name="Pooja Verma",
            email=sample_email,
            phone="9123456789",
            city="Kanpur",
            organization_or_college="IIT Kanpur",
            newsletter_opt_in=True,
            event_alerts_opt_in=True,
            sms_or_whatsapp_opt_in=True,
            auth_token="mem_token_sample_pooja_2026"
        )
        member.set_interests(["Annakshetra & Hunger Relief", "Community Volunteering", "Youth Mental Health"])
        member.set_skills(["Field Logistics", "Student Mentoring"])
        member.set_preferred_causes(["Physical Quotient", "Emotional Quotient"])
        member.add_participation("volunteer_applied", {
            "interest": "Hunger relief & community kitchen",
            "ref": "VOL-261120-9251",
            "date": "2026-11-18"
        })
        member.add_participation("event_attended", {
            "title": "Annakshetra Weekend Community Kitchen",
            "location": "Bithoor, Kanpur"
        })
        db.session.add(member)

    # Seed Sample AI Enquiries
    if AIEnquiry.query.count() == 0:
        sample_enquiries = [
            AIEnquiry(
                enquiry_ref="ENQ-2026-1001",
                name="Siddharth Mehta",
                email="siddharth.m@techcorp.in",
                phone="9876501234",
                category="CSR & Institutional",
                urgency="high",
                message="Our company wants to sponsor the daily Annakshetra community kitchen in Kanpur under our CSR program for FY 2026-27. Could you please share the 80G registration certificates and audit reports?",
                ai_summary="CSR sponsor enquiry for Annakshetra kitchen FY 2026-27 with request for 80G/12A statutory certificates.",
                ai_suggested_response="Acknowledge CSR interest, confirm 80G/12A certificate eligibility, offer to connect directly with Karunam Founder Alumni team.",
                source="ai_chat",
                status="assigned",
                assigned_admin="admin"
            ),
            AIEnquiry(
                enquiry_ref="ENQ-2026-1002",
                name="Ananya Rastogi",
                email="ananya.r@gmail.com",
                phone="9823456781",
                category="Mental Health Support",
                urgency="high",
                message="I am experiencing extreme panic attacks ahead of my upcoming semester exams in Prayagraj. Can I speak confidentially to a psychologist?",
                ai_summary="Urgent tele-counseling request for academic panic attacks in Prayagraj.",
                ai_suggested_response="Prioritize emergency care: provide 24/7 hotline +91 76077 70942 and book immediate tele-counseling slot.",
                source="ai_chat",
                status="in_progress",
                assigned_admin="counselor"
            )
        ]
        for eq in sample_enquiries:
            db.session.add(eq)

    from app.models.models import Mentor
    demo_mentors = [
        {
            "name": "Aarav Sharma (Demo)",
            "educational_background": "B.Tech Computer Science",
            "college": "NIT Karnataka",
            "degree": "B.Tech in Computer Science",
            "previous_companies": ["Microsoft"],
            "current_company": "Microsoft",
            "experience_years": 9,
            "technical_skills": ["C++", "DSA", "JavaScript", "System Design"],
            "areas_of_expertise": ["Software Engineering", "Backend Development"],
            "industry_experience": ["Software", "Cloud"],
            "projects": ["Distributed cloud services"],
            "achievements": [],
            "mentorship_areas": ["Internship Preparation", "Career Planning", "Technical Interviews"],
            "preferred_student_profiles": ["CSE students", "Software engineering aspirants"],
            "availability": "Weekends",
            "languages": ["English", "Hindi"],
            "biography": "Demo mentor profile for testing software engineering mentorship recommendations.",
        },
        {
            "name": "Neha Kapoor (Demo)",
            "educational_background": "B.Tech Computer Science",
            "college": "IIT Delhi",
            "degree": "B.Tech in Computer Science",
            "previous_companies": ["Google"],
            "current_company": "Google",
            "experience_years": 11,
            "technical_skills": ["C++", "Python", "DSA", "Java"],
            "areas_of_expertise": ["Software Engineering", "Technical Interviews", "System Design"],
            "industry_experience": ["Technology", "Product Engineering"],
            "projects": ["Large-scale search infrastructure"],
            "achievements": [],
            "mentorship_areas": ["Internship Preparation", "Career Guidance", "DSA"],
            "preferred_student_profiles": ["Students targeting major technology companies"],
            "availability": "Twice monthly",
            "languages": ["English", "Hindi"],
            "biography": "Demo mentor profile for testing major-company internship preparation recommendations.",
        },
        {
            "name": "Rohan Iyer (Demo)",
            "educational_background": "MCA",
            "college": "Pune University",
            "degree": "MCA",
            "previous_companies": ["Amazon"],
            "current_company": "Independent Backend Consultant",
            "experience_years": 7,
            "technical_skills": ["Java", "Python", "APIs", "Databases", "Docker"],
            "areas_of_expertise": ["Backend Development", "Microservices"],
            "industry_experience": ["Software", "Fintech"],
            "projects": ["Backend systems"],
            "achievements": [],
            "mentorship_areas": ["Project Guidance", "Backend Development", "Internship Preparation"],
            "preferred_student_profiles": ["Backend-focused CSE students"],
            "availability": "Weekday evenings",
            "languages": ["English"],
            "biography": "Demo mentor profile for backend engineering and project guidance.",
        },
        {
            "name": "Dr. Meera Nair (Demo)",
            "educational_background": "PhD Computer Science",
            "college": "IISc Bengaluru",
            "degree": "PhD in Computer Science",
            "previous_companies": ["Microsoft Research"],
            "current_company": "University Research Lab",
            "experience_years": 13,
            "technical_skills": ["Python", "Machine Learning", "Statistics", "Research"],
            "areas_of_expertise": ["AI", "Machine Learning", "Research"],
            "industry_experience": ["Research", "AI"],
            "projects": ["Machine learning research"],
            "achievements": [],
            "mentorship_areas": ["Research Guidance", "AI/ML Careers", "Graduate Applications"],
            "preferred_student_profiles": ["AI/ML and research-oriented students"],
            "availability": "Flexible",
            "languages": ["English", "Hindi"],
            "biography": "Demo mentor profile for AI/ML research and graduate career guidance.",
        },
        {
            "name": "Kabir Singh (Demo)",
            "educational_background": "BCA",
            "college": "Local College",
            "degree": "BCA",
            "previous_companies": [],
            "current_company": "Software Company",
            "experience_years": 3,
            "technical_skills": ["HTML", "CSS"],
            "areas_of_expertise": ["Frontend Development"],
            "industry_experience": ["Software"],
            "projects": ["Company websites"],
            "achievements": [],
            "mentorship_areas": ["Basic Frontend Learning"],
            "preferred_student_profiles": ["Beginner web students"],
            "availability": "Limited",
            "languages": ["Hindi"],
            "biography": "Demo low-relevance mentor profile with limited career mentorship experience.",
        },
    ]
    for record in demo_mentors:
        if Mentor.query.filter_by(name=record["name"]).first():
            continue
        mentor = Mentor(
            name=record["name"],
            educational_background=record["educational_background"],
            college=record["college"],
            degree=record["degree"],
            previous_companies_json=json.dumps(record["previous_companies"]),
            current_company=record["current_company"],
            experience_years=record["experience_years"],
            technical_skills_json=json.dumps(record["technical_skills"]),
            areas_of_expertise_json=json.dumps(record["areas_of_expertise"]),
            industry_experience_json=json.dumps(record["industry_experience"]),
            projects_json=json.dumps(record["projects"]),
            achievements_json=json.dumps(record["achievements"]),
            mentorship_areas_json=json.dumps(record["mentorship_areas"]),
            preferred_student_profiles_json=json.dumps(record["preferred_student_profiles"]),
            availability=record["availability"],
            languages_json=json.dumps(record["languages"]),
            biography=record["biography"],
            is_demo=True,
        )
        db.session.add(mentor)

    db.session.commit()

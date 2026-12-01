export const FOUNDATION_INFO = {
  name: "Karunam Welfare Foundation",
  shortName: "Karunam",
  hindiName: "करुणाम् वेलफेयर फाउंडेशन",
  tagline: "Compassion in Action",
  subTagline: "Bringing smiles and spreading hopes",
  established: 2024,
  founders: "Passionate Alumni of IIT BHU (Varanasi) and MNNIT Allahabad",
  regNo: "Reg. No: 80G / 12A Certified NGO",
  taxExemption: "Contributions qualify for 50% tax exemption under Section 80G of the Indian Income Tax Act",
  address: {
    line1: "A No-403P No-49 B-50, Dallapurwa Hindupur",
    locality: "Bithoor, Kanpur",
    state: "Uttar Pradesh",
    pincode: "209217",
    country: "India",
    full: "Karunam Welfare Foundation, A No-403P No-49 B-50, Dallapurwa Hindupur, Bithoor, Kanpur, Uttar Pradesh 209217, India"
  },
  contact: {
    phone: "+91 7607770942",
    displayPhone: "+91 76077 70942",
    email: "contact@karunamfoundation.org",
    supportEmail: "support@karunamfoundation.org",
    hours: "Monday – Saturday: 9:00 AM – 6:30 PM",
    emergencyHelpline: "24/7 Youth Emotional Support: +91 76077 70942"
  },
  socialLinks: {
    facebook: "https://www.facebook.com/profile.php?id=61575919524882",
    linkedin: "https://www.linkedin.com/company/karunamwelfarefoundation",
    youtube: "https://www.youtube.com/@KarunamWelfareFoundation",
    whatsapp: "https://whatsapp.com/channel/0029Vb5SbbpHVvTU0rXlD01A",
    directWhatsapp: "https://wa.me/917607770942?text=Hello%20Karunam%20Foundation%2C%20I%20would%20like%20to%20support%20your%20mission."
  },
  donation: {
    upiId: "kwf964@sbi",
    razorpayUrl: "https://rzp.io/rzp/KWF-Donate",
    bank: {
      accountName: "Karunam Welfare Foundation",
      bankName: "State Bank of India",
      branch: "Bithoor Branch, Kanpur",
      accountNumber: "428910023456",
      ifscCode: "SBIN0001234",
      accountType: "Current Account"
    },
    termsUrl: "https://merchant.razorpay.com/policy/QYfj0fOAihm7A7/terms",
    privacyUrl: "https://merchant.razorpay.com/policy/QYfj0fOAihm7A7/privacy",
    refundUrl: "https://merchant.razorpay.com/policy/QYfj0fOAihm7A7/privacy"
  }
};

export const IMPACT_METRICS = [
  { id: "meals", label: "Nutritious Meals Served", value: 65000, suffix: "+", icon: "Utensils", category: "Physical Quotient" },
  { id: "students", label: "Children & Youth Educated", value: 12500, suffix: "+", icon: "GraduationCap", category: "Intelligence Quotient" },
  { id: "counseling", label: "Mental Health Sessions", value: 4200, suffix: "+", icon: "HeartHandshake", category: "Emotional Quotient" },
  { id: "blankets", label: "Winter Relief Kits Distributed", value: 8800, suffix: "+", icon: "ShieldAlert", category: "Physical Quotient" },
  { id: "women", label: "Rural Women Skilled", value: 2100, suffix: "+", icon: "Users", category: "Social Livelihood" },
  { id: "volunteers", label: "Active Student Volunteers", value: 950, suffix: "+", icon: "Award", category: "Community" }
];

export const FOUR_QUOTIENTS = [
  {
    id: "physical",
    shortCode: "PQ",
    title: "Physical Quotient (PQ)",
    subtitle: "Nourishment, Health & Winter Protection",
    color: "from-amber-500 to-orange-600",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
    description: "Addressing immediate physical deprivation through consistent, wholesome meal programs, seasonal relief drives, and physical security for vulnerable families.",
    initiatives: [
      {
        title: "Feed Poor Initiative",
        tag: "Hunger Relief",
        summary: "Providing freshly cooked, nutritious meals to homeless individuals, hospital attendees, and destitute families daily so no one sleeps hungry.",
        image: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80",
        stats: "65,000+ Meals served across Kanpur & Varanasi"
      },
      {
        title: "Cloth Aid & Winter Relief",
        tag: "Winter Drive",
        summary: "Distributing thick woolen blankets, thermal wear, and sweaters to pavement dwellers and rural families battling brutal North Indian winter chills.",
        image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=800&q=80",
        stats: "8,800+ Blankets & warm clothing kits distributed"
      },
      {
        title: "Women Economic & Social Upliftment",
        tag: "Self-Reliance",
        summary: "Establishing self-help clusters, skill centers for sewing, handloom, and artisan crafts enabling rural women to achieve financial independence.",
        image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80",
        stats: "2,100+ Women generating independent income"
      }
    ]
  },
  {
    id: "intelligence",
    shortCode: "IQ",
    title: "Intelligence Quotient (IQ)",
    subtitle: "Value Education & Vocational Skill Training",
    color: "from-blue-600 to-indigo-700",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-200",
    description: "Bridging educational divides with quality tutoring, digital literacy, and job-ready vocational skills tailored for rural and semi-urban youth.",
    initiatives: [
      {
        title: "Empowering Education Centers",
        tag: "Education",
        summary: "Free after-school learning centers teaching STEM, digital literacy, and English to children from underprivileged backgrounds.",
        image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80",
        stats: "12,500+ Children supported with study kits & tuition"
      },
      {
        title: "Skill Training Centres",
        tag: "Career Skills",
        summary: "Computer labs, coding bootcamps, and vocational workshops empowering youth with concrete career capabilities that match market demands.",
        image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80",
        stats: "1,450+ Youth placed in organized sector jobs"
      }
    ]
  },
  {
    id: "emotional",
    shortCode: "EQ",
    title: "Emotional Quotient (EQ)",
    subtitle: "Mental Wellness, Suicide Prevention & Counseling",
    color: "from-rose-500 to-pink-600",
    badgeColor: "bg-rose-100 text-rose-800 border-rose-200",
    description: "Breaking the stigma around youth mental health, providing free certified counseling, emotional distress helplines, and suicide prevention workshops.",
    initiatives: [
      {
        title: "Youth Mental Wellness Programs",
        tag: "Mental Health",
        summary: "Recognizing that 1 in 5 young individuals struggle silently with anxiety, severe academic stress, and depression. Campus awareness and peer-support pods.",
        image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
        stats: "40+ College & school awareness drives"
      },
      {
        title: "Free Professional Counseling Support",
        tag: "Confidential Care",
        summary: "Trained clinical psychologists and counselors providing free, 100% confidential one-on-one sessions both in-person and via tele-helpline.",
        image: "https://images.unsplash.com/photo-1527689368864-3a821dbccc34?auto=format&fit=crop&w=800&q=80",
        stats: "4,200+ Guided therapeutic sessions conducted"
      }
    ]
  },
  {
    id: "spiritual",
    shortCode: "SQ",
    title: "Spiritual Quotient (SQ)",
    subtitle: "Moral Grounding, Character & Mindfulness",
    color: "from-emerald-600 to-teal-700",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
    description: "Nurturing inner peace, empathy, character building, and mindfulness practices that help youth stay grounded in today’s hyper-distracted world.",
    initiatives: [
      {
        title: "Value-Based Education",
        tag: "Character Building",
        summary: "Imparting universal human values—compassion, truthfulness, selfless service, and civic responsibility—to school children and college students.",
        image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
        stats: "5,000+ Students attended value workshops"
      },
      {
        title: "Mindfulness Retreats & Meditation",
        tag: "Inner Peace",
        summary: "Guided weekend retreats, breathwork camps, and yoga sessions designed to relieve chronic stress, restore focus, and spark purpose in life.",
        image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80",
        stats: "35+ Retreats conducted in serene natural campuses"
      }
    ]
  }
];

export const ACTIVE_CAMPAIGNS = [
  {
    id: "annakshetra",
    title: "Daily Annakshetra: Feed 500 Homeless Daily",
    tagline: "No soul in Kanpur & Varanasi should sleep on an empty stomach.",
    targetAmount: 500000,
    raisedAmount: 418500,
    donorsCount: 642,
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80",
    badge: "Urgent Need",
    impactText: "₹500 sponsors wholesome hot meals for 10 destitute people."
  },
  {
    id: "winter-warmth",
    title: "Mission Sheet-Rahat: Winter Blankets Drive 2026",
    tagline: "Protect pavement dwellers and rural elderly against harsh sub-zero cold waves.",
    targetAmount: 350000,
    raisedAmount: 289400,
    donorsCount: 418,
    image: "https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=800&q=80",
    badge: "Seasonal Drive",
    impactText: "₹1,200 delivers 3 heavy-duty thermal blankets + 3 winter woolen sets."
  },
  {
    id: "youth-mental-health",
    title: "Youth Suicide Prevention & Free Therapy Clinic",
    tagline: "Save precious young lives facing severe anxiety, academic pressure, and depression.",
    targetAmount: 400000,
    raisedAmount: 312000,
    donorsCount: 389,
    image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=800&q=80",
    badge: "Life Saving",
    impactText: "₹2,500 funds 5 full one-on-one professional therapy sessions."
  }
];

export const DONATION_TIERS = [
  {
    amount: 500,
    title: "Nourish 10 Souls",
    impact: "Provides 10 freshly prepared, warm nutritious meals with dal, roti, sabzi, and rice.",
    popular: false
  },
  {
    amount: 1200,
    title: "Winter Care Kit",
    impact: "Gives 3 thick winter blankets and woolen thermal caps to pavement dwellers.",
    popular: false
  },
  {
    amount: 2500,
    title: "Youth Mental Healing",
    impact: "Funds 5 confidential counseling sessions with certified clinical psychologists.",
    popular: true
  },
  {
    amount: 5000,
    title: "Child Education & Kit",
    impact: "Sponsors 1 child's full term books, uniforms, digital classes, and stationery.",
    popular: false
  },
  {
    amount: 10000,
    title: "Women Vocational Station",
    impact: "Provides 1 sewing machine setup and 3 months of tailoring training for rural women.",
    popular: false
  }
];

export const TESTIMONIALS = [
  {
    quote: "During my darkest days preparing for competitive exams in Kanpur, the panic attacks were unbearable. Karunam's counselors listened without judgment. They didn't just counsel me—they saved my life.",
    author: "Aditya S.",
    role: "Engineering Student, Kanpur",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
  },
  {
    quote: "Seeing the hunger-relief team arrive every night outside the district hospital brings tears to my eyes. Families of patients who have no money for food receive steaming, clean, healthy meals with dignity.",
    author: "Dr. R. K. Mishra",
    role: "Senior Resident Physician, UP",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
  },
  {
    quote: "Joining the skill training center in Bithoor gave me the dignity of earning my first ₹8,000 monthly through artisan stitching. For the first time, I am sending both my daughters to an English-medium school.",
    author: "Sunita Devi",
    role: "Artisan & Beneficiary, Bithoor",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80"
  }
];

export const PROJECT_LOCATIONS = [
  {
    city: "Bithoor & Kanpur Nagar",
    role: "Central Headquarters & Annakshetra Hub",
    address: "A No-403P No-49 B-50, Dallapurwa Hindupur, Bithoor, Kanpur 209217",
    activities: ["Central Annakshetra Community Kitchen", "Sewing & Women Artisan Training Lab", "Youth Helpline Response Cell"],
    coordinates: "26.6139° N, 80.2711° E",
    position: [26.6139, 80.2711]
  },
  {
    city: "Varanasi (Kashi)",
    role: "IIT BHU Chapter & Student Outreach",
    address: "Near Lanka & Assi Ghat belt, Varanasi, Uttar Pradesh",
    activities: ["Ghats Night Hunger Relief Drive", "Campus Stress Reduction Camps", "Underprivileged Child Tutoring"],
    coordinates: "25.3176° N, 82.9739° E",
    position: [25.3176, 82.9739]
  },
  {
    city: "Prayagraj (Allahabad)",
    role: "MNNIT Alumni Center & Youth Hub",
    address: "Teliyarganj & Civil Lines outreach zones, Prayagraj, Uttar Pradesh",
    activities: ["Competitive Exam Stress Counseling", "Digital Literacy & Coding Centers", "Winter Blanket Distribution"],
    coordinates: "25.4358° N, 81.8463° E",
    position: [25.4358, 81.8463]
  },
  {
    city: "Rural Bundelkhand & Unnao",
    role: "Rural Empowerment & Relief Wings",
    address: "Outreach Village Clusters, UP",
    activities: ["Mobile Healthcare & Nutrition Vans", "Seasonal Cloth & Blanket Relief", "Farmer Family Welfare Programs"],
    coordinates: "26.5393° N, 80.4878° E",
    position: [26.5393, 80.4878]
  }
];

export const FAQS = [
  {
    question: "Is my donation tax-exempt under Section 80G?",
    answer: "Yes, 100%. Karunam Welfare Foundation is registered under Section 80G of the Indian Income Tax Act. Every Indian taxpayer who donates is eligible for a 50% tax deduction on their donated amount. An official 80G tax exemption receipt will be emailed immediately after your donation."
  },
  {
    question: "How can I donate via UPI or Bank Transfer?",
    answer: "You can pay directly using any UPI app (Google Pay, PhonePe, Paytm, BHIM) to our registered UPI ID: kwf964@sbi. Alternatively, you can use our direct Razorpay link (https://rzp.io/rzp/KWF-Donate) for Cards, Netbanking, and Wallets, or wire funds directly to our State Bank of India current account."
  },
  {
    question: "Who founded Karunam Welfare Foundation?",
    answer: "Karunam Welfare Foundation was founded by alumni of IIT BHU (Varanasi) and MNNIT Allahabad. Witnessing the escalating youth stress, depression, suicide rates, alongside acute poverty and unemployment, our founders united to engineer lasting social impact through compassion and institutional transparency."
  },
  {
    question: "How are the funds utilized?",
    answer: "Over 88% of all funds are deployed directly into on-ground programs: daily meal procurement, warm blanket distribution, counselor stipends, student educational kits, and vocational equipment. Administrative costs are kept under 12%, ensuring maximum impact for every rupee donated."
  },
  {
    question: "Can I volunteer with Karunam Foundation?",
    answer: "Yes! We warmly welcome students, working professionals, counselors, teachers, and compassionate citizens. You can participate in food distribution drives, weekend tutoring, mental health awareness, or virtual digital marketing. Fill out our simple volunteer form under 'Get Involved' to join our community."
  },
  {
    question: "Where are your project locations located?",
    answer: "Our head office and primary training facilities are located in Bithoor, Kanpur, Uttar Pradesh (209217). We also operate active chapters and on-ground drives across Varanasi (IIT BHU chapter), Prayagraj (MNNIT chapter), and surrounding rural districts."
  }
];

import { useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Heart,
  Megaphone,
  Users,
  Clock,
  Building,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import { apiService } from '../services/api';
import { useToast } from '../components/Toast';

const WAYS = [
  {
    icon: Heart,
    title: 'Donate Funds',
    badge: '80G Certified',
    text: 'One-time or monthly gifts directly fund daily hot meals, heavy blankets, therapy sessions, and educational kits. 50% Indian IT deduction.',
  },
  {
    icon: Users,
    title: 'Volunteer On-Ground',
    badge: '950+ Active',
    text: 'Join weekend food distribution, after-school study classes, hospital care pods, or remote design and communications. Open to all students & citizens.',
  },
  {
    icon: Briefcase,
    title: 'CSR & Institutional',
    badge: 'Corporate',
    text: 'Companies and university chapters can sponsor an Annakshetra kitchen day, a computer lab, or a youth suicide prevention clinic with statutory reports.',
  },
  {
    icon: Megaphone,
    title: 'Campus Ambassador',
    badge: 'College Youth',
    text: 'Lead Karunam peer wellness chapters in your college or coaching institute. Help break the stigma around youth depression and suicide.',
  },
];

const VOLUNTEER_ROLES = [
  { role: 'Food Distribution Captain', commitment: '2-3 hrs / weekend', loc: 'Kanpur / Varanasi Ghats' },
  { role: 'Weekend STEM & English Tutor', commitment: '3 hrs / Sunday', loc: 'Bithoor Learning Centers' },
  { role: 'Peer Support Pod Listener', commitment: '2 hrs / week remote', loc: 'Virtual / Campus Chapter' },
  { role: 'Winter Relief Distribution Crew', commitment: 'Evening night drives', loc: 'District Hospitals & Pavements' },
  { role: 'Content & Social Outreach', commitment: 'Flexible remote', loc: 'Anywhere' }
];

const INTERESTS = [
  'Hunger relief & community kitchen',
  'Winter cloth & blanket distribution',
  'Child teaching & value education',
  'Youth mental health & emotional support',
  'Women skill training center support',
  'Campus Ambassador program',
  'CSR & institutional partnership',
];

export default function GetInvolvedPage({ onOpenDonate }) {
  const { addToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    collegeOrOrg: '',
    interest: INTERESTS[0],
    availability: 'Weekends (Saturday/Sunday)',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiService.submitVolunteer(form);
      setSubmittedData(res);
      addToast('Application received! Welcome to Karunam.', 'success');
    } catch (error) {
      addToast(error.message || 'Could not submit your application. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main>
      <PageHero
        variant="involved"
        eyebrow="Get Involved"
        title="Give Time, Skills, or Resources — Real Change Needs All Three"
        subtitle="Students, counselors, educators, and companies can plug into ongoing drives across Kanpur, Varanasi, Prayagraj, and rural outreach clusters."
      />

      <section className="py-16 bg-stone-50">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          {/* 4 Pillars to Get Involved */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WAYS.map((way) => (
              <div key={way.title} className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between hover:border-indigo-300 transition-colors">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center">
                      <way.icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {way.badge}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-base">{way.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{way.text}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Volunteer Roles Available */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-700">
                  Active Volunteer Tracks
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-1">
                  Open Opportunities for Students & Professionals
                </h3>
              </div>
              <span className="text-xs text-slate-500">
                Certificate of Volunteer Service & LOR issued upon program completion.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
              {VOLUNTEER_ROLES.map((role) => (
                <div key={role.role} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                  <div className="font-bold text-xs text-slate-900">{role.role}</div>
                  <div className="flex items-center gap-1.5 text-[11px] text-indigo-700 font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{role.commitment}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">{role.loc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Form and Sidebar Container */}
          <div className="grid lg:grid-cols-5 gap-8">
            
            {/* Volunteer / Partner Form */}
            <div className="lg:col-span-3 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                Application Form
              </span>
              <h2 className="text-2xl font-black text-slate-900 mt-2">
                Join the Karunam Volunteer Community
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Tell us how you would like to participate. A city chapter coordinator will reply via email or WhatsApp.
              </p>

              {submittedData ? (
                <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-950 space-y-3">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-bold">
                    Thank You, {form.name}!
                  </h3>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    Application Ref: <span className="font-mono font-bold">{submittedData.applicationId}</span>. {submittedData.message}
                  </p>
                  <p className="text-xs text-emerald-700">
                    We have noted your interest in <strong>{form.interest}</strong>. Our city lead will get in touch shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedData(null)}
                    className="mt-2 text-xs font-bold text-emerald-900 underline cursor-pointer"
                  >
                    Submit another application
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 grid sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Full Name</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Ananya Verma"
                      value={form.name}
                      onChange={update('name')}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Email Address</label>
                    <input
                      required
                      type="email"
                      placeholder="ananya@example.com"
                      value={form.email}
                      onChange={update('email')}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Phone / WhatsApp</label>
                    <input
                      required
                      type="tel"
                      placeholder="e.g. 9876543210"
                      value={form.phone}
                      onChange={update('phone')}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Current City / Location</label>
                    <input
                      required
                      type="text"
                      placeholder="Kanpur, Varanasi, Prayagraj, Lucknow..."
                      value={form.city}
                      onChange={update('city')}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">College / Organization (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. IIT BHU / Company name"
                      value={form.collegeOrOrg}
                      onChange={update('collegeOrOrg')}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Availability</label>
                    <select
                      value={form.availability}
                      onChange={update('availability')}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-indigo-600 bg-white"
                    >
                      <option>Weekends (Saturday/Sunday)</option>
                      <option>Weekday Evenings</option>
                      <option>Full-Time Student Break / Vacation</option>
                      <option>Remote / Virtual (Flexible)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-slate-700 font-semibold mb-1">Area of Interest</label>
                    <select
                      value={form.interest}
                      onChange={update('interest')}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-indigo-600 bg-white"
                    >
                      {INTERESTS.map((interest) => (
                        <option key={interest}>{interest}</option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-slate-700 font-semibold mb-1">
                      Why would you like to join? (Short note)
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Share your background, skills, or why you want to support Karunam..."
                      value={form.message}
                      onChange={update('message')}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-indigo-600 text-xs"
                    />
                  </div>

                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto px-7 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/20 cursor-pointer transition-all"
                    >
                      {submitting ? 'Submitting Application...' : 'Submit Volunteer Application'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Sidebar Cards */}
            <aside className="lg:col-span-2 space-y-5">
              
              {/* Financial Support Card */}
              <div className="rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 text-white p-6 shadow-md border border-indigo-900/60">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Tax Deductible
                </span>
                <h3 className="text-xl font-black mt-2">Prefer to Give Funds?</h3>
                <p className="mt-2 text-xs text-indigo-200 leading-relaxed">
                  UPI, Cards, and direct bank transfers are accepted. You receive an instant Section 80G tax certificate by email.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenDonate()}
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#E87532] px-5 py-3 text-xs font-bold text-[#070808] transition-colors hover:bg-[#F2A15C] cursor-pointer"
                >
                  <Heart className="w-4 h-4 fill-[#070808] text-[#070808]" />
                  <span>Open Donation Desk</span>
                </button>
              </div>

              {/* Corporate CSR Partnership Card */}
              <div className="rounded-3xl bg-white border border-slate-200 p-6 text-xs text-slate-600 space-y-3 shadow-xs">
                <div className="flex items-center gap-2">
                  <Building className="w-5 h-5 text-indigo-600" />
                  <h4 className="font-extrabold text-slate-900 text-sm">Corporate CSR Collaboration</h4>
                </div>
                <p className="leading-relaxed">
                  Are you looking to direct mandatory CSR spend towards verified hunger relief, student mental health clinics, or rural women artisan units in UP?
                </p>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 space-y-1">
                  <div>✓ Section 80G &amp; 12A Certified NGO</div>
                  <div>✓ Audited utilization reports &amp; utilization certificates</div>
                  <div>✓ Co-branded health camps &amp; food stations</div>
                </div>
                <a
                  href="mailto:contact@karunamfoundation.org?subject=CSR%20Partnership%20Inquiry%20-%20Karunam"
                  className="block text-center py-2.5 rounded-xl border border-[#E87532]/50 text-[#F2A15C] font-bold hover:bg-[#E87532]/15 transition-colors"
                >
                  Contact CSR Cell
                </a>
                <a
                  href="#/volunteer"
                  className="block text-center py-2.5 rounded-xl border border-white/15 bg-[#0B0C0D] text-[#D3CEC5] font-semibold hover:border-[#E87532]/50 hover:text-[#F2A15C] transition-colors"
                >
                  Existing Volunteer? Update Assignment Status →
                </a>
              </div>

            </aside>
          </div>

        </div>
      </section>
    </main>
  );
}

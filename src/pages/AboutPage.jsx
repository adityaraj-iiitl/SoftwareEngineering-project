import { useState } from 'react';
import {
  Building2,
  Compass,
  Heart,
  MapPin,
  Target,
  Users,
  CheckCircle2,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import TransparencySection from '../components/TransparencySection';
import { FOUNDATION_INFO, PROJECT_LOCATIONS } from '../data/foundationData';

const TABS = [
  { id: 'story', label: 'Overview & Story' },
  { id: 'vision', label: 'Vision & Mission' },
  { id: 'identity', label: 'Identity & Founders' },
  { id: 'transparency', label: '80G & Transparency' },
  { id: 'locations', label: 'Project Locations' },
];

export default function AboutPage({ subTab, onOpenDonate }) {
  const [tab, setTab] = useState(subTab || 'story');
  const [prevSubTab, setPrevSubTab] = useState(subTab);

  if (subTab !== prevSubTab) {
    setPrevSubTab(subTab);
    if (subTab) setTab(subTab);
  }

  return (
    <main>
      <PageHero
        variant="about"
        eyebrow="About Karunam"
        title="Compassion in action, built by alumni who refused to look away"
        subtitle={`${FOUNDATION_INFO.founders}. Established ${FOUNDATION_INFO.established}. ${FOUNDATION_INFO.regNo}.`}
      />

      {/* Sticky Tab Navigation */}
      <div className="bg-[#111314] border-b border-white/12 sticky top-[var(--kw-header-height,96px)] z-30 shadow-xs">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex gap-2 overflow-x-auto py-3">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                tab === item.id
                  ? 'bg-[#E87532] text-[#070808] shadow-sm'
                  : 'bg-[#181A1C] text-[#D3CEC5] border border-white/10 hover:bg-[#222528] hover:text-[#F2A15C]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <section className="py-16 bg-stone-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* TAB 1: STORY */}
          {tab === 'story' && (
            <div className="space-y-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                  Our Origin Story
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mt-3">
                  Solving the problems that stay invisible
                </h2>
                <p className="text-sm font-semibold text-amber-700 mt-1">
                  Your support is really powerful.
                </p>
              </div>

              <div className="space-y-4 text-slate-700 leading-relaxed text-base sm:text-lg">
                <p>
                  Founded by passionate alumni of IIT BHU (Varanasi) and MNNIT Allahabad, Karunam Welfare Foundation was born out of a deep concern for the growing challenges faced by today&apos;s youth and society — rising stress, depression among youth, alarming suicide rates, widespread poverty, and an increasing number of unskilled individuals struggling to find direction and purpose.
                </p>
                <p>
                  During their collegiate days in Varanasi and Prayagraj, the founders witnessed the harsh duality of Indian cities: intense academic expectations and career anxiety on one hand, and pavement poverty, hunger outside district hospitals, and lack of dignified livelihoods on the other.
                </p>
                <p>
                  Our work is not just a service. It is an institutional movement to build a society where every individual is valued, skilled, and emotionally resilient, capable of leading a life filled with purpose, dignity, and compassion.
                </p>
              </div>

              <div className="grid sm:grid-cols-3 gap-4 pt-4">
                {[
                  { icon: Heart, title: 'Compassion first', text: 'Dignity in every meal, blanket, and free counseling session.' },
                  { icon: Users, title: 'Youth-led & Alumni Driven', text: 'Over 950 student volunteers and alumni chapters across Uttar Pradesh.' },
                  { icon: Compass, title: 'Four quotients', text: 'Physical, intelligence, emotional, and spiritual growth in tandem.' },
                ].map((card) => (
                  <div key={card.title} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                    <card.icon className="w-6 h-6 text-indigo-600" />
                    <h3 className="mt-3 font-bold text-slate-900 text-sm">{card.title}</h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">{card.text}</p>
                  </div>
                ))}
              </div>

              <div className="p-6 rounded-3xl bg-white border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Want to partner with our movement?</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Explore our on-ground activities or volunteer in Kanpur/Varanasi.</p>
                </div>
                <button
                  type="button"
                  onClick={onOpenDonate}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition-colors cursor-pointer shrink-0"
                >
                  Contribute to the Mission
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: VISION & MISSION */}
          {tab === 'vision' && (
            <div className="space-y-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                  Guiding Principles
                </span>
                <h2 className="text-3xl font-black text-slate-900 mt-3">Vision and mission</h2>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
                    <Target className="w-6 h-6" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900">Our Vision</h3>
                  <p className="text-slate-700 leading-relaxed text-sm">
                    A world where no young soul is left unheard, unseen, or unsupported — recognizing the silent struggles of 1 in 5 young individuals facing depression, anxiety, or emotional distress.
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
                    We envision self-reliant rural communities where poverty does not prevent children from learning, nor elderly from winter warmth.
                  </p>
                </div>

                <div className="bg-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 text-rose-300 flex items-center justify-center">
                    <Heart className="w-6 h-6 fill-rose-300" />
                  </div>
                  <h3 className="text-2xl font-black">Our Mission</h3>
                  <p className="text-indigo-100 leading-relaxed text-sm">
                    Provide hope, healing, and empowerment by addressing mental, emotional, and physical well-being through safe support, nutritious food, skill training centres, and career workshops.
                  </p>
                  <p className="text-xs text-indigo-300 leading-relaxed pt-2 border-t border-white/10">
                    We fill the invisible gaps — those less spoken about but deeply felt — because real change begins where others often stop looking.
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
                <h4 className="text-lg font-extrabold text-slate-900">
                  The Four Pillars We Build On
                </h4>
                <div className="grid sm:grid-cols-2 gap-4 text-xs text-slate-700">
                  <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-100">
                    <strong className="text-amber-900 block text-sm mb-1">Physical Quotient (PQ)</strong>
                    Eradicating hunger with daily Annakshetra meals and winter blanket aid for pavement dwellers.
                  </div>
                  <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100">
                    <strong className="text-blue-900 block text-sm mb-1">Intelligence Quotient (IQ)</strong>
                    STEM tuition kits, computer labs, and market-ready vocational skills for youth and rural women.
                  </div>
                  <div className="p-3.5 rounded-xl bg-rose-50/60 border border-rose-100">
                    <strong className="text-rose-900 block text-sm mb-1">Emotional Quotient (EQ)</strong>
                    Free confidential psychological counseling, suicide prevention drives, and college mental health pods.
                  </div>
                  <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-100">
                    <strong className="text-emerald-900 block text-sm mb-1">Spiritual Quotient (SQ)</strong>
                    Universal human values, character grounding, and guided mindfulness retreats to combat modern burnout.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: IDENTITY & FOUNDERS */}
          {tab === 'identity' && (
            <div className="space-y-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                  Leadership & Standing
                </span>
                <h2 className="text-3xl font-black text-slate-900 mt-3">Our identity and founders</h2>
              </div>

              <p className="text-slate-700 leading-relaxed text-sm sm:text-base">
                Karunam Welfare Foundation ({FOUNDATION_INFO.hindiName}) derives its name from the Sanskrit root for compassion. Founded in {FOUNDATION_INFO.established} by alumni of IIT BHU (Varanasi) and MNNIT Allahabad, the foundation combines elite technological discipline with grassroots philanthropy.
              </p>

              {/* Founder Chapters */}
              <div className="grid sm:grid-cols-2 gap-5">
                <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                      IIT BHU
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">Varanasi Alumni Chapter</h4>
                      <p className="text-xs text-slate-500">Student Mentorship & Ghats Food Drives</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Undergraduate and alumni volunteers managing weekend study circles and late-night hunger distribution across Kashi and hospital wards.
                  </p>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                      MNNIT
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">Prayagraj Alumni Chapter</h4>
                      <p className="text-xs text-slate-500">Exam Stress Clinic & Skill Labs</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Engineering alumni mobilizing mental health awareness and vocational training setups for aspirants battling competitive stress in UP.
                  </p>
                </div>
              </div>

              {/* Legal Cards */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                  <Building2 className="w-6 h-6 text-indigo-600" />
                  <h3 className="mt-3 font-bold text-slate-900 text-sm">Legal & Statutory Standing</h3>
                  <p className="mt-2 text-xs text-slate-600 font-semibold">{FOUNDATION_INFO.regNo}</p>
                  <p className="mt-1 text-xs text-slate-500">{FOUNDATION_INFO.taxExemption}</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                  <MapPin className="w-6 h-6 text-indigo-600" />
                  <h3 className="mt-3 font-bold text-slate-900 text-sm">Registered Headquarters</h3>
                  <p className="mt-2 text-xs text-slate-600">{FOUNDATION_INFO.address.full}</p>
                  <p className="mt-1 text-xs text-slate-500">Helpline: {FOUNDATION_INFO.contact.displayPhone}</p>
                  <p className="text-xs text-slate-500">Email: {FOUNDATION_INFO.contact.email}</p>
                </div>
              </div>

              <div className="flex justify-start">
                <button
                  type="button"
                  onClick={onOpenDonate}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E87532] hover:bg-[#F2A15C] text-[#070808] text-xs font-bold cursor-pointer shadow-md shadow-[#E87532]/20 transition-all"
                >
                  <Heart className="w-4 h-4 fill-[#070808] text-[#070808]" />
                  <span>Support the Founders&apos; Mission</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: TRANSPARENCY & 80G */}
          {tab === 'transparency' && (
            <TransparencySection onOpenDonate={onOpenDonate} />
          )}

          {/* TAB 5: PROJECT LOCATIONS */}
          {tab === 'locations' && (
            <div className="space-y-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                  On-Ground Footprint
                </span>
                <h2 className="text-3xl font-black text-slate-900 mt-3">Project locations</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Headquartered in Bithoor, Kanpur, with active ground chapters and drives across Uttar Pradesh.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                {PROJECT_LOCATIONS.map((place) => (
                  <article key={place.city} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs hover:border-indigo-300 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-lg font-black text-slate-900">{place.city}</h3>
                        <p className="text-xs font-semibold text-indigo-700">{place.role}</p>
                        <p className="text-xs text-slate-600 pt-1 leading-relaxed">{place.address}</p>
                        <p className="text-[11px] font-mono text-slate-400">{place.coordinates}</p>
                        
                        <div className="pt-3 border-t border-slate-100 mt-3">
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                            Key Ongoing Activities:
                          </span>
                          <ul className="space-y-1">
                            {place.activities.map((activity) => (
                              <li key={activity} className="text-xs text-slate-700 flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                <span>{activity}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

        </div>
      </section>
    </main>
  );
}

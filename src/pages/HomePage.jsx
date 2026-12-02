import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  FileCheck2,
  Heart,
  HeartHandshake,
  MapPin,
  Quote,
  ShieldCheck,
  Sparkles,
  Users,
  Utensils,
} from 'lucide-react';
import HeroCarousel from '../components/HeroCarousel';
import ImpactStats from '../components/ImpactStats';
import QuotientsSection from '../components/QuotientsSection';
import FaqList from '../components/FaqList';
import TaxCalculator from '../components/TaxCalculator';
import InitiativeDetailModal from '../components/InitiativeDetailModal';
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ACTIVE_CAMPAIGNS,
  FAQS,
  PROJECT_LOCATIONS,
  TESTIMONIALS,
} from '../data/foundationData';
import { apiService } from '../services/api';

function progress(raised, target) {
  if (!target || target <= 0) return 0;
  return Math.min(100, Math.round((raised / target) * 100));
}

const AI_CAPABILITIES = [
  {
    num: '01',
    tab: 'assistance',
    title: 'AI Social Assistance',
    tag: 'Bilingual Triage · EN / HI',
    metric: '< 2s intake classification',
    description:
      'Understands urgent food, education, and medical needs in English or Hindi and routes each beneficiary to verified next steps.',
    icon: HeartHandshake,
  },
  {
    num: '02',
    tab: 'documents',
    title: 'AI Document Verification',
    tag: 'SHA-256 + OCR',
    metric: 'Human-in-the-loop authority',
    description:
      'Extracts text from submitted certificates and checks file integrity while preserving full human administrator sign-off.',
    icon: FileCheck2,
  },
  {
    num: '03',
    tab: 'crisis',
    title: 'Social Crisis Intelligence',
    tag: 'Anomaly Detection',
    metric: '7-day moving baseline',
    description:
      'Detects unusual demand surges, emerging regional hotspots, and sudden resource shortages from live operational records.',
    icon: AlertTriangle,
  },
  {
    num: '04',
    tab: 'volunteering',
    title: 'Smart Volunteer Matching',
    tag: 'Multi-Factor Scoring',
    metric: 'Skill · Proximity · Load',
    description:
      'Pairs student and alumni volunteers with open field requests using transparent compatibility and workload scoring.',
    icon: Users,
  },
  {
    num: '05',
    tab: 'food',
    title: 'Intelligent Food Distribution',
    tag: 'Zero-Waste Logistics',
    metric: 'Distance & shelf-life aware',
    description:
      'Connects surplus kitchen donations to nearby shelters and Annakshetra centres before perishability windows close.',
    icon: Utensils,
  },
  {
    num: '06',
    tab: 'analytics',
    title: 'Social Impact Analytics',
    tag: 'Live Telemetry',
    metric: '80G & regional insights',
    description:
      'Visualizes verified meals delivered, active campaigns, volunteer deployments, and regional relief velocity in real time.',
    icon: BarChart3,
  },
];

export default function HomePage({ onNavigate, onOpenDonate, onOpenCounseling, onRequireAi }) {
  const [selectedInitiative, setSelectedInitiative] = useState(null);
  const [selectedQuotient, setSelectedQuotient] = useState(null);
  const [campaigns, setCampaigns] = useState(ACTIVE_CAMPAIGNS);

  useEffect(() => {
    let isMounted = true;
    apiService
      .getCampaigns()
      .then((data) => {
        if (isMounted && data && Array.isArray(data) && data.length > 0) {
          setCampaigns(data);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const handleOpenDetail = (init, quotient) => {
    setSelectedInitiative(init);
    setSelectedQuotient(quotient);
  };

  const openAiModule = (tab) => {
    if (onRequireAi) {
      onRequireAi(tab);
    } else {
      onNavigate('ai-solutions', tab);
    }
  };

  return (
    <main className="bg-[#070808] text-[#F5F0E8]">
      <HeroCarousel
        onNavigate={onNavigate}
        onOpenDonate={onOpenDonate}
        onOpenCounseling={onOpenCounseling}
        onExploreAi={openAiModule}
      />

      {/* 6-Pillar AI Technology Product Showcase */}
      <section className="relative overflow-hidden bg-[#070808] py-24 sm:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-[#E87532]/[0.09] blur-[140px]"
        />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.28em] text-[#E87532]">
                <Sparkles className="h-3.5 w-3.5" />
                Karunam AI Platform
              </p>
              <h2 className="mt-4 font-editorial text-4xl font-semibold leading-[0.98] tracking-[-0.03em] text-[#F5F0E8] sm:text-5xl lg:text-6xl">
                Intelligence behind every act of kindness.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#A7A39B]">
              Six purpose-built AI modules engineered by IIT BHU &amp; MNNIT alumni to scale verified social impact with human accountability.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {AI_CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/[0.09] bg-gradient-to-b from-[#121416] to-[#0B0C0D] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#E87532]/50 hover:shadow-[0_20px_60px_rgba(232,117,50,0.14)]"
                >
                  <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#E87532]/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-[#F2A15C]">{item.num}</span>
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-[#BEB8AE]">
                        {item.tag}
                      </span>
                    </div>

                    <div className="mt-6 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E87532]/30 bg-[#E87532]/12 text-[#F2A15C] transition-transform duration-300 group-hover:scale-105">
                      <Icon className="h-5 w-5" />
                    </div>

                    <h3 className="mt-5 text-xl font-bold tracking-tight text-[#F5F0E8]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#A7A39B]">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-7 flex items-center justify-between border-t border-white/[0.08] pt-4">
                    <span className="font-mono text-[11px] text-[#8F8D87]">{item.metric}</span>
                    <button
                      type="button"
                      onClick={() => openAiModule(item.tab)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#F2A15C] transition-colors group-hover:text-[#F5F0E8] cursor-pointer"
                    >
                      <span>Explore</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <div className="ember-divider" />

      {/* Operational Pipeline */}
      <section className="relative bg-[#0B0C0D] py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#E87532]">
                How Karunam Works
              </p>
              <h2 className="mt-3 max-w-2xl font-editorial text-4xl font-semibold leading-tight text-[#F5F0E8] sm:text-5xl">
                From first need to measurable impact.
              </h2>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8F8D87]">
              5-Stage Verified Delivery Pipeline
            </span>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-5">
            {[
              ['Identify Need', 'Bilingual AI intake & helpline'],
              ['Understand Problem', 'Triage urgency & document checks'],
              ['Match Resources', 'Smart volunteer & food routing'],
              ['Deliver Assistance', 'On-ground chapters across UP'],
              ['Measure Impact', 'Beneficiary confirmation & 80G audit'],
            ].map(([step, desc], index) => (
              <div
                key={step}
                className="relative rounded-2xl border border-white/[0.08] bg-[#111314] p-5 transition-colors hover:border-[#E87532]/40"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#F2A15C]">0{index + 1}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E87532]/70" />
                </div>
                <h3 className="mt-6 text-base font-bold text-[#F5F0E8]">{step}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#8F8D87]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ImpactStats />

      {/* About Us High-Level Summary */}
      <section className="py-24 bg-[#070808]">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E87532]/30 bg-[#E87532]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F2A15C]">
              About Karunam
            </span>
            <h2 className="mt-4 font-editorial text-4xl font-semibold leading-[1.04] tracking-tight text-[#F5F0E8] sm:text-5xl">
              We&apos;re on a mission to solve the problems that stay invisible.
            </h2>
            <p className="mt-3 text-sm font-semibold text-[#F2A15C]">
              Your support creates lasting structural dignity.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#A7A39B]">
              Founded by alumni of IIT BHU (Varanasi) and MNNIT Allahabad, Karunam was born out of deep concern for rising youth depression, academic distress, hunger outside district hospitals, and lack of dignified rural livelihoods.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#A7A39B]">
              We combine engineering precision with grassroots compassion—building a society where every young person is emotionally resilient, skilled, and supported.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('about', 'story')}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E87532] to-[#F2A15C] px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#070808] transition-all hover:brightness-110 cursor-pointer"
              >
                <span>Read our full story</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('about', 'transparency')}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-5 py-3 text-xs font-semibold text-[#F5F0E8] transition-colors hover:border-[#E87532]/50 hover:text-[#F2A15C] cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>80G &amp; Financial Transparency</span>
              </button>
            </div>
          </div>

          <div className="group relative min-h-[360px] overflow-hidden rounded-3xl border border-white/12 shadow-[0_24px_80px_rgba(0,0,0,0.6)]">
            <img
              src="https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1200&q=80"
              alt="Volunteers serving a community meal"
              className="h-full min-h-[360px] w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070808] via-[#070808]/35 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#F2A15C]">
                Ground Action · Annakshetra
              </span>
              <p className="mt-1.5 text-base font-semibold text-[#F5F0E8]">
                Over 65,000+ hot meals served across hospital gates &amp; river ghats in Uttar Pradesh.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="subtle-divider" />

      {/* Vision & Mission Banner */}
      <section className="relative overflow-hidden bg-[#0B0C0D] py-20 text-[#F5F0E8]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-[#E87532]/15 blur-[130px]"
        />
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <span className="inline-flex rounded-full border border-[#E87532]/30 bg-[#E87532]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F2A15C]">
            Vision &amp; Mission
          </span>
          <h2 className="mt-4 max-w-4xl font-editorial text-4xl font-semibold leading-[1.04] tracking-tight sm:text-5xl">
            No young soul left unheard, unseen, or unsupported.
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#BEB8AE]">
            We recognize the silent struggles of 1 in 5 young people facing depression, anxiety, or emotional distress. Our mission unites confidential counseling, nutritious meals, skill centres, and rural women&apos;s empowerment under one transparent movement.
          </p>
          <div className="mt-7 flex flex-wrap gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('about', 'vision')}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E87532] to-[#F2A15C] px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#070808] transition-all hover:brightness-110 cursor-pointer"
            >
              <span>Explore Vision &amp; Mission</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            {onOpenCounseling && (
              <button
                type="button"
                onClick={onOpenCounseling}
                className="inline-flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-950/40 px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-rose-200 transition-colors hover:bg-rose-900/50 cursor-pointer"
              >
                <Heart className="h-4 w-4 fill-rose-400 text-rose-400" />
                <span>Youth Emotional Support</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* The 4 Quotients Interactive Component */}
      <QuotientsSection
        onNavigate={onNavigate}
        onOpenDonate={onOpenDonate}
        onOpenDetail={handleOpenDetail}
      />

      {/* Active Crowdfunding Campaigns */}
      <section className="bg-[#070808] py-24 border-t border-white/[0.07]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex rounded-full border border-[#E87532]/30 bg-[#E87532]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F2A15C]">
                Direct Relief Drives
              </span>
              <h2 className="mt-3 font-editorial text-4xl font-semibold text-[#F5F0E8] sm:text-5xl">
                Where your rupee goes this season
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenDonate()}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E87532] to-[#F2A15C] px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#070808] shadow-lg transition-all hover:brightness-110 cursor-pointer"
            >
              <Heart className="h-4 w-4" />
              <span>Donate now (80G Eligible)</span>
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {campaigns.map((campaign) => (
              <article
                key={campaign.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#101214] transition-all duration-300 hover:-translate-y-1 hover:border-[#E87532]/45"
              >
                <div className="relative h-52 w-full overflow-hidden">
                  <img
                    src={campaign.image}
                    alt={campaign.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101214] via-transparent to-transparent" />
                  <span className="absolute left-3.5 top-3.5 rounded-full border border-white/15 bg-[#070808]/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F2A15C] backdrop-blur-md">
                    {campaign.badge}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="text-lg font-bold text-[#F5F0E8]">{campaign.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A7A39B]">{campaign.tagline}</p>
                    <div className="mt-5">
                      <div className="mb-1.5 flex justify-between text-xs font-semibold text-[#C7C2B8]">
                        <span>₹{campaign.raisedAmount.toLocaleString('en-IN')} raised</span>
                        <span className="font-mono text-[#F2A15C]">
                          {progress(campaign.raisedAmount, campaign.targetAmount)}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#E87532] to-[#F2A15C]"
                          style={{ width: `${progress(campaign.raisedAmount, campaign.targetAmount)}%` }}
                        />
                      </div>
                      <p className="mt-2 text-[11px] text-[#8F8D87]">
                        {campaign.donorsCount} donors · goal ₹{campaign.targetAmount.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <p className="mt-3 text-xs font-medium text-[#F2A15C]">{campaign.impactText}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDonate(campaign.title)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border border-[#E87532]/40 bg-[#E87532]/15 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#F2A15C] transition-all hover:bg-[#E87532] hover:text-[#070808] cursor-pointer"
                  >
                    <Heart className="h-3.5 w-3.5" />
                    <span>Support this drive</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 80G Tax Calculator Section */}
      <section className="bg-[#0B0C0D] py-16 border-t border-white/[0.06]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <TaxCalculator onOpenDonate={onOpenDonate} />
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-[#070808] py-24 border-t border-white/[0.06]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="inline-flex rounded-full border border-[#E87532]/30 bg-[#E87532]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F2A15C]">
              Community Voices
            </span>
            <h2 className="mt-3 font-editorial text-4xl font-semibold text-[#F5F0E8] sm:text-5xl">
              Lives changed on the ground
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.author}
                className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#101214] p-6"
              >
                <div>
                  <Quote className="h-6 w-6 text-[#E87532]/80" />
                  <blockquote className="mt-4 text-sm italic leading-relaxed text-[#D5CFC4]">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-white/10 pt-4">
                  <img
                    src={item.image}
                    alt={item.author}
                    className="h-11 w-11 rounded-full object-cover ring-1 ring-[#E87532]/40"
                  />
                  <div>
                    <div className="text-sm font-bold text-[#F5F0E8]">{item.author}</div>
                    <div className="text-xs text-[#8F8D87]">{item.role}</div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Chapters & Questions Grid */}
      <section className="border-t border-white/[0.07] bg-[#0B0C0D] py-24">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-flex rounded-full border border-[#E87532]/30 bg-[#E87532]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F2A15C]">
              Where We Work
            </span>
            <h2 className="mt-3 font-editorial text-4xl font-semibold text-[#F5F0E8]">
              Chapters across Uttar Pradesh
            </h2>
            <div className="relative z-0 isolate mt-6 h-72 overflow-hidden rounded-3xl border border-white/10 bg-[#111314] shadow-[0_20px_70px_rgba(0,0,0,0.4)] sm:h-80">
              <MapContainer
                center={[26.1, 81.55]}
                zoom={7}
                scrollWheelZoom={false}
                aria-label="Map of Karunam Foundation project locations"
                className="impact-map h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {PROJECT_LOCATIONS.map((place) => (
                  <CircleMarker
                    key={place.city}
                    center={place.position}
                    radius={8}
                    pathOptions={{ color: '#F2A15C', fillColor: '#E87532', fillOpacity: 0.9, weight: 2 }}
                  >
                    <Popup>
                      <strong>{place.city}</strong>
                      <br />
                      {place.role}
                    </Popup>
                  </CircleMarker>
                ))}
              </MapContainer>
            </div>
            <div className="mt-6 space-y-3.5">
              {PROJECT_LOCATIONS.map((place) => (
                <div key={place.city} className="rounded-2xl border border-white/10 bg-[#101214] p-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E87532]" />
                    <div>
                      <h3 className="text-sm font-bold text-[#F5F0E8]">{place.city}</h3>
                      <p className="mt-0.5 text-xs font-semibold text-[#F2A15C]">{place.role}</p>
                      <p className="mt-1 text-xs text-[#A7A39B]">{place.activities.join(' · ')}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('about', 'locations')}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#F2A15C] hover:text-[#E87532] cursor-pointer"
            >
              <span>View detailed location maps &amp; activities</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div>
            <span className="inline-flex rounded-full border border-[#E87532]/30 bg-[#E87532]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F2A15C]">
              Questions
            </span>
            <h2 className="mb-6 mt-3 font-editorial text-4xl font-semibold text-[#F5F0E8]">
              Before you give
            </h2>
            <FaqList items={FAQS.slice(0, 4)} />
          </div>
        </div>
      </section>

      <div className="ember-divider" />

      {/* Closing CTA */}
      <section className="relative overflow-hidden bg-[#070808] py-24 text-[#F5F0E8] sm:py-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/2 h-96 w-[640px] -translate-x-1/2 rounded-full bg-[#E87532]/18 blur-[150px]"
        />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#E87532]">Take Action</p>
            <h2 className="mt-5 font-editorial text-5xl font-semibold leading-[0.98] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
              Small actions. Measurable impact. Stronger communities.
            </h2>
          </div>
          <div className="mt-10 flex flex-wrap gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('get-involved')}
              className="rounded-full bg-gradient-to-r from-[#E87532] to-[#F2A15C] px-7 py-4 text-xs font-bold uppercase tracking-[0.12em] text-[#070808] transition-all hover:brightness-110 cursor-pointer"
            >
              Become a Volunteer
            </button>
            <button
              type="button"
              onClick={() => onNavigate('assistance')}
              className="rounded-full border border-white/20 px-7 py-4 text-xs font-bold uppercase tracking-[0.12em] text-[#F5F0E8] transition-colors hover:border-[#E87532] hover:text-[#F2A15C] cursor-pointer"
            >
              Request Assistance
            </button>
            <button
              type="button"
              onClick={() => onOpenDonate()}
              className="rounded-full border border-white/20 px-7 py-4 text-xs font-bold uppercase tracking-[0.12em] text-[#F5F0E8] transition-colors hover:border-[#E87532] hover:text-[#F2A15C] cursor-pointer"
            >
              Support Our Mission
            </button>
          </div>
        </div>
      </section>

      <InitiativeDetailModal
        initiative={selectedInitiative}
        quotient={selectedQuotient}
        isOpen={!!selectedInitiative}
        onClose={() => setSelectedInitiative(null)}
        onOpenDonate={onOpenDonate}
      />
    </main>
  );
}

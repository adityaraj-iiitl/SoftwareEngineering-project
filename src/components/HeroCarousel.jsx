import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  GraduationCap,
  Heart,
  ShieldCheck,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { FOUNDATION_INFO } from '../data/foundationData';

const SLIDES = [
  {
    id: 1,
    tag: 'AI-Powered Humanitarian Ecosystem',
    title: 'Youth emotional care, nutrition & dignity.',
    subtitle:
      'Connecting students and underserved families across India with AI-triaged social assistance, confidential youth counseling, and transparent 80G relief.',
    image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1920&q=85',
    primaryCta: 'Explore AI Solutions',
    secondaryCta: 'Support Our Mission',
    highlightBadge: '65,000+ Meals Served',
    badgeIcon: Utensils,
    telemetryLabel: 'LIVE INTELLIGENCE · KANPUR & VARANASI',
  },
  {
    id: 2,
    tag: '24/7 Confidential Emotional Care',
    title: 'No young soul left unheard or unsupported.',
    subtitle:
      'AI-guided crisis detection paired with licensed human counselors to support students navigating academic stress, anxiety, and life transitions.',
    image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1920&q=85',
    primaryCta: 'Book Confidential Counseling',
    secondaryCta: 'Call 24/7 Helpline',
    highlightBadge: '4,200+ Free Therapy Sessions',
    badgeIcon: Heart,
    telemetryLabel: 'YOUTH CARE CELL · RESPONSE < 15 MIN',
  },
  {
    id: 3,
    tag: 'Education, Mentorship & Rural Livelihood',
    title: 'Bridging invisible gaps with precision & heart.',
    subtitle:
      'Matching volunteer mentors, rural artisan cooperatives, and surplus food distribution hubs through transparent scoring and measurable impact.',
    image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1920&q=85',
    primaryCta: 'Explore AI Solutions',
    secondaryCta: 'Volunteer With Us',
    highlightBadge: '12,500+ Students Mentored',
    badgeIcon: GraduationCap,
    telemetryLabel: '4-QUOTIENT MODEL · PQ · IQ · EQ · SQ',
  },
];

export default function HeroCarousel({ onNavigate, onOpenDonate, onOpenCounseling, onExploreAi }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(interval);
  }, [isPaused]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);

  const slide = SLIDES[currentSlide];
  const BadgeIcon = slide.badgeIcon;

  return (
    <section
      className="relative w-full min-h-[780px] lg:min-h-[860px] overflow-hidden bg-[#070808] flex items-center"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Full-bleed background extending behind the fixed transparent navbar */}
      {SLIDES.map((s, index) => (
        <div
          key={s.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === currentSlide ? 'opacity-100 z-0' : 'opacity-0 z-0 pointer-events-none'
          }`}
        >
          <img
            src={s.image}
            alt={s.tag}
            className={`h-full w-full object-cover object-center transition-transform duration-[9000ms] ease-out ${
              index === currentSlide ? 'scale-105' : 'scale-100'
            }`}
          />
          {/* Warm orange/crimson cinematic color grading + deep directional scrims */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(100deg, rgba(7,8,8,0.95) 0%, rgba(16,9,7,0.82) 45%, rgba(42,16,8,0.44) 78%, rgba(7,8,8,0.68) 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(7,8,8,0.62) 0%, rgba(7,8,8,0.08) 28%, rgba(7,8,8,0.22) 70%, #070808 100%)',
            }}
          />
          {/* Subtle architectural grid & warm ember ambient glows */}
          <div className="absolute inset-0 cinematic-grid-bg opacity-35" />
          <div className="pointer-events-none absolute -left-24 top-1/3 h-[420px] w-[420px] rounded-full bg-[#E87532]/20 blur-[140px]" />
          <div className="pointer-events-none absolute right-[8%] top-[18%] h-[360px] w-[360px] rounded-full bg-[#D94E28]/20 blur-[130px] animate-pulse-slow" />
        </div>
      ))}

      {/* Hero Foreground Composition — padded from top so content sits naturally below transparent header */}
      <div className="relative z-20 mx-auto w-full max-w-[1480px] px-4 pt-36 pb-28 sm:px-6 sm:pt-40 lg:px-10 lg:pt-44 lg:pb-32">
        <div className="grid items-end gap-12 lg:grid-cols-[minmax(0,1.25fr)_380px]">
          <div className="space-y-6">
            {/* Editorial eyebrow + 80G trust pill */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.26em] text-[#F2A15C]">
                <span className="h-px w-10 bg-gradient-to-r from-[#E87532] to-[#F2A15C]" />
                {slide.tag}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-[#0B0C0D]/60 px-3 py-1 text-[11px] font-semibold text-emerald-300 backdrop-blur-md">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Section 80G & 12A Certified
              </span>
            </div>

            {/* Central Headline — kept as requested with elevated editorial treatment */}
            <h1 className="max-w-4xl font-editorial text-[2.85rem] font-semibold leading-[0.96] tracking-[-0.03em] text-[#F5F0E8] sm:text-6xl lg:text-7xl xl:text-[5.4rem]">
              Technology that transforms{' '}
              <span className="bg-gradient-to-r from-[#F2A15C] via-[#E87532] to-[#FF8E53] bg-clip-text italic text-transparent">
                compassion into action.
              </span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[#CEC8BD] sm:text-lg">
              {slide.subtitle}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  if (currentSlide === 1 && onOpenCounseling) {
                    onOpenCounseling();
                  } else if (onExploreAi) {
                    onExploreAi('assistance');
                  } else {
                    onNavigate('ai-solutions', 'assistance');
                  }
                }}
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#E87532] to-[#F2A15C] px-7 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[#070808] shadow-[0_12px_36px_rgba(232,117,50,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>{slide.primaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (currentSlide === 1) {
                    window.location.href = `tel:${FOUNDATION_INFO.contact.phone}`;
                  } else if (currentSlide === 2) {
                    onNavigate('get-involved');
                  } else {
                    onOpenDonate();
                  }
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-[#0B0C0D]/45 px-6 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#F5F0E8] backdrop-blur-md transition-all duration-200 hover:border-[#E87532]/70 hover:bg-[#E87532]/15 hover:text-[#F2A15C] cursor-pointer"
              >
                {currentSlide === 0 && <Heart className="h-3.5 w-3.5 text-[#E87532]" />}
                <span>{slide.secondaryCta}</span>
              </button>
            </div>

            {/* Live Impact Pill */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="inline-flex items-center gap-2.5 rounded-2xl border border-white/15 bg-[#0B0C0D]/65 px-4 py-2 text-xs text-[#D5CFC4] backdrop-blur-md">
                <BadgeIcon className="h-4 w-4 text-[#F2A15C]" />
                <span className="font-semibold text-[#F5F0E8]">{slide.highlightBadge}</span>
                <span className="text-white/25">•</span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#A7A39B]">
                  100% Verified Impact
                </span>
              </div>
            </div>
          </div>

          {/* Right-side Architectural Telemetry / Platform Overlay Card */}
          <aside className="hidden lg:block">
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#0B0C0D]/65 p-6 backdrop-blur-xl shadow-[0_24px_80px_rgba(0,0,0,0.55)]">
              <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[#E87532]/20 blur-2xl pointer-events-none" />
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2A15C]">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                  Platform Telemetry
                </span>
                <Cpu className="h-4 w-4 text-[#E87532]" />
              </div>

              <p className="mt-4 font-mono text-[10px] tracking-[0.18em] text-[#8F8D87]">
                {slide.telemetryLabel}
              </p>

              <div className="mt-4 space-y-3">
                {[
                  { label: 'AI Social Assistance', value: 'English & Hindi Triage', tab: 'assistance' },
                  { label: 'Crisis Intelligence', value: '7-Day Surge Detection', tab: 'crisis' },
                  { label: 'Smart Food Matching', value: 'Zero-Waste Logistics', tab: 'food' },
                  { label: 'Document Verification', value: 'OCR + Human Review', tab: 'documents' },
                ].map((row) => (
                  <button
                    key={row.label}
                    type="button"
                    onClick={() => (onExploreAi ? onExploreAi(row.tab) : onNavigate('ai-solutions', row.tab))}
                    className="group flex w-full items-center justify-between rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5 text-left transition-all hover:border-[#E87532]/45 hover:bg-[#E87532]/[0.08] cursor-pointer"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#F5F0E8] group-hover:text-[#F2A15C]">
                        {row.label}
                      </p>
                      <p className="text-[10px] text-[#8F8D87]">{row.value}</p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-[#74736E] transition-transform group-hover:translate-x-0.5 group-hover:text-[#F2A15C]" />
                  </button>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-[11px] text-[#A7A39B]">
                <span className="inline-flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5 text-[#E87532]" />
                  88% Direct Ground Relief
                </span>
                <span className="font-mono text-[#F2A15C]">IIT BHU · MNNIT</span>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Bottom Slide Controls */}
      <div className="absolute inset-x-0 bottom-7 z-20 mx-auto flex max-w-[1480px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-2">
          {SLIDES.map((s, index) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setCurrentSlide(index)}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                index === currentSlide
                  ? 'w-10 bg-gradient-to-r from-[#E87532] to-[#F2A15C] shadow-[0_0_12px_rgba(232,117,50,0.6)]'
                  : 'w-2.5 bg-white/30 hover:bg-white/60'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={prevSlide}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#0B0C0D]/55 text-white backdrop-blur-md transition-all hover:border-[#E87532]/70 hover:text-[#F2A15C] cursor-pointer"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#0B0C0D]/55 text-white backdrop-blur-md transition-all hover:border-[#E87532]/70 hover:text-[#F2A15C] cursor-pointer"
            aria-label="Next slide"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

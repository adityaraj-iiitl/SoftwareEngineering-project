import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  ArrowRight, 
  ChevronLeft, 
  ChevronRight, 
  ShieldCheck, 
  Sparkles, 
  Users, 
  GraduationCap, 
  Utensils 
} from 'lucide-react';
import { FOUNDATION_INFO } from '../data/foundationData';

const SLIDES = [
  {
    id: 1,
    tag: "Youth emotional support",
    title: "When academic pressure feels overwhelming, help should be within reach",
    subtitle: "Karunam connects students and young people with confidential counseling, crisis guidance, and a clear path to support.",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1920&q=85",
    primaryCta: "Book Confidential Counseling",
    secondaryCta: "Explore Youth Support",
    highlightBadge: "65,000+ Meals Served",
    badgeIcon: Utensils
  },
  {
    id: 2,
    tag: "Immediate crisis support",
    title: "No young person should face distress alone",
    subtitle: "Use the 24/7 support line for urgent emotional distress or request a free, confidential counseling session.",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1920&q=85",
    primaryCta: "Sponsor a Therapy Session",
    secondaryCta: "Call 24/7 Helpline",
    highlightBadge: "4,200+ Free Therapy Sessions",
    badgeIcon: Heart
  },
  {
    id: 3,
    tag: "Education & Rural Livelihood",
    title: "Bridging Invisible Gaps with Dignity & Purpose",
    subtitle: "Empowering underprivileged children with value-based schooling and equipping rural women with self-reliant tailoring, handloom, and vocational crafts.",
    image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1920&q=85",
    primaryCta: "Sponsor a Child's Future",
    secondaryCta: "Volunteer With Us",
    highlightBadge: "12,500+ Students Mentored",
    badgeIcon: GraduationCap
  }
];

export default function HeroCarousel({ onNavigate, onOpenDonate, onOpenCounseling }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isPaused]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const slide = SLIDES[currentSlide];
  const BadgeIcon = slide.badgeIcon;

  return (
    <section 
      className="relative w-full h-[620px] sm:h-[680px] lg:h-[720px] bg-slate-950 overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Slides */}
      {SLIDES.map((s, index) => (
        <div
          key={s.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
          }`}
        >
          {/* High-res Image */}
          <img
            src={s.image}
            alt={s.title}
            className="w-full h-full object-cover object-center transform scale-105 transition-transform duration-10000"
          />

          {/* Modern Dark/Color Overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/70 to-slate-950/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/50" />
        </div>
      ))}

      {/* Hero Foreground Content */}
      <div className="relative z-20 max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
        <div className="max-w-4xl space-y-6">
          
          {/* Top Tag & Floating Trust Badge */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-indigo-500/25 text-indigo-300 border border-indigo-400/30 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              {slide.tag}
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 text-emerald-300 border border-white/15 backdrop-blur-md">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Section 80G Certified
            </span>
          </div>

          {/* Main Hero Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl xl:text-7xl font-black text-white tracking-tight leading-[1.12]">
            {slide.title}
          </h1>

          {/* Subtitle / Mission Statement */}
          <p className="text-base sm:text-lg xl:text-xl text-slate-300 max-w-3xl leading-relaxed font-normal">
            {slide.subtitle}
          </p>

          {/* CTA Buttons */}
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              onClick={() => {
                if (currentSlide === 0 && onOpenCounseling) {
                  onOpenCounseling();
                } else {
                  onOpenDonate();
                }
              }}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
            >
              <Heart className="w-4 h-4 text-rose-300 fill-rose-300" />
              <span>{slide.primaryCta}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                if (currentSlide === 1) {
                  window.location.href = `tel:${FOUNDATION_INFO.contact.phone}`;
                } else if (currentSlide === 2) {
                  onNavigate('get-involved');
                } else {
                  onNavigate('activities');
                }
              }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl font-semibold text-sm text-white bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md transition-all duration-200 cursor-pointer"
            >
              <span>{slide.secondaryCta}</span>
            </button>
          </div>

          {/* Metric Highlight Chip */}
          <div className="pt-4 flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-700/80 backdrop-blur-md text-xs text-slate-300">
              <BadgeIcon className="w-4 h-4 text-amber-400" />
              <span className="font-semibold text-white">{slide.highlightBadge}</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400">100% Verified Impact</span>
            </div>
          </div>

        </div>
      </div>

      {/* Navigation Arrows */}
      <div className="absolute z-20 bottom-8 right-6 sm:right-12 flex items-center gap-3">
        <button
          onClick={prevSlide}
          className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/25 border border-white/20 backdrop-blur-md text-white flex items-center justify-center transition-all cursor-pointer"
          aria-label="Previous slide"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={nextSlide}
          className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/25 border border-white/20 backdrop-blur-md text-white flex items-center justify-center transition-all cursor-pointer"
          aria-label="Next slide"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Dot Indicators */}
      <div className="absolute z-20 bottom-8 left-6 sm:left-12 flex items-center gap-2">
        {SLIDES.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
              index === currentSlide
                ? 'w-8 bg-indigo-500'
                : 'w-2.5 bg-white/30 hover:bg-white/60'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}

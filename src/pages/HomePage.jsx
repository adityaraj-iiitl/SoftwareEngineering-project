import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, 
  Heart, 
  MapPin, 
  Quote, 
  ShieldCheck
} from 'lucide-react';
import HeroCarousel from '../components/HeroCarousel';
import ImpactStats from '../components/ImpactStats';
import QuotientsSection from '../components/QuotientsSection';
import FaqList from '../components/FaqList';
import TaxCalculator from '../components/TaxCalculator';
import InitiativeDetailModal from '../components/InitiativeDetailModal';
import {
  ACTIVE_CAMPAIGNS,
  FAQS,
  FOUNDATION_INFO,
  PROJECT_LOCATIONS,
  TESTIMONIALS,
} from '../data/foundationData';
import { apiService } from '../services/api';

function progress(raised, target) {
  if (!target || target <= 0) return 0;
  return Math.min(100, Math.round((raised / target) * 100));
}

export default function HomePage({ onNavigate, onOpenDonate, onOpenCounseling }) {
  const [selectedInitiative, setSelectedInitiative] = useState(null);
  const [selectedQuotient, setSelectedQuotient] = useState(null);
  const [campaigns, setCampaigns] = useState(ACTIVE_CAMPAIGNS);

  useEffect(() => {
    let isMounted = true;
    apiService.getCampaigns().then((data) => {
      if (isMounted && data && Array.isArray(data) && data.length > 0) {
        setCampaigns(data);
      }
    }).catch(() => {});
    return () => { isMounted = false; };
  }, []);

  const handleOpenDetail = (init, quotient) => {
    setSelectedInitiative(init);
    setSelectedQuotient(quotient);
  };

  return (
    <main>
      <HeroCarousel
        onNavigate={onNavigate}
        onOpenDonate={onOpenDonate}
        onOpenCounseling={onOpenCounseling}
      />
      <ImpactStats />

      {/* About Us High-Level Summary */}
      <section className="py-20 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              About Karunam
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl xl:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              We&apos;re on a mission to solve the problems that stay invisible
            </h2>
            <p className="mt-3 text-sm font-semibold text-amber-700">
              Your support is really powerful.
            </p>
            <p className="mt-4 text-slate-600 leading-relaxed text-base xl:text-lg">
              Founded by passionate alumni of IIT BHU (Varanasi) and MNNIT Allahabad, Karunam was born out of a deep concern for the growing challenges faced by today&apos;s society — rising stress and depression among youth, alarming suicide rates, widespread poverty, and an increasing number of unskilled people struggling to find direction.
            </p>
            <p className="mt-4 text-slate-600 leading-relaxed text-base xl:text-lg">
              Our work is a movement to build a society where every individual is valued, skilled, and emotionally strong, capable of leading a life filled with purpose, dignity, and compassion.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('about', 'story')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer transition-colors shadow-sm"
              >
                <span>Read our full story</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('about', 'transparency')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>80G & Financial Transparency</span>
              </button>
            </div>
          </div>

          <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-xl min-h-[300px] relative group">
            <img
              src="https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1200&q=80"
              alt="Volunteers serving a community meal"
              className="w-full h-full object-cover min-h-[340px] group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-6">
              <div className="text-white">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block">Ground Action</span>
                <p className="text-sm font-semibold">Over 65,000+ meals served across hospital gates & ghats in UP.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission Banner */}
      <section className="py-16 bg-gradient-to-r from-indigo-950 via-slate-950 to-indigo-950 text-white relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-300 bg-white/10 px-3 py-1 rounded-full border border-white/15">
            Vision and Mission
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight max-w-4xl leading-tight">
            No young soul left unheard, unseen, or unsupported
          </h2>
          <p className="mt-4 max-w-4xl text-indigo-100 leading-relaxed text-base xl:text-lg">
            We recognize the silent struggles of 1 in 5 young people facing depression, anxiety, or emotional distress. Our mission is hope, healing, and empowerment — through safe support, nutritious food, skill centres, and career workshops. Beyond mental wellness we run Fight Hunger and winter relief drives, women&apos;s empowerment in rural areas, and value-based education.
          </p>
          <p className="mt-4 max-w-4xl text-indigo-200/90 leading-relaxed text-base">
            We fill the invisible gaps — the ones less spoken about but deeply felt — because real change begins where others often stop looking.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => onNavigate('about', 'vision')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-indigo-900 text-xs font-bold cursor-pointer hover:bg-indigo-50 transition-colors shadow-md"
            >
              <span>Explore Vision & Mission</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            {onOpenCounseling && (
              <button
                type="button"
                onClick={onOpenCounseling}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer transition-colors shadow-md"
              >
                <Heart className="w-4 h-4 fill-white" />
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
      <section className="py-20 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                Direct Relief Drives
              </span>
              <h2 className="mt-2 text-3xl xl:text-4xl font-black text-slate-900">Where your rupee goes this season</h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenDonate()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer shadow-md shadow-indigo-600/20 transition-all"
            >
              <Heart className="w-4 h-4 fill-rose-300 text-rose-300" />
              <span>Donate now (80G Eligible)</span>
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {campaigns.map((campaign) => (
              <article key={campaign.id} className="rounded-3xl border border-slate-200 overflow-hidden bg-white shadow-sm flex flex-col hover:border-indigo-300 transition-colors">
                <div className="relative h-48 w-full">
                  <img src={campaign.image} alt={campaign.title} className="w-full h-full object-cover" />
                  <span className="absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-950/80 text-white">
                    {campaign.badge}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base">{campaign.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{campaign.tagline}</p>
                    <div className="mt-4">
                      <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1">
                        <span>₹{campaign.raisedAmount.toLocaleString('en-IN')} raised</span>
                        <span>{progress(campaign.raisedAmount, campaign.targetAmount)}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-600 to-purple-600"
                          style={{ width: `${progress(campaign.raisedAmount, campaign.targetAmount)}%` }}
                        />
                      </div>
                      <p className="mt-2 text-[11px] text-slate-400">{campaign.donorsCount} donors · goal ₹{campaign.targetAmount.toLocaleString('en-IN')}</p>
                    </div>
                    <p className="mt-3 text-xs font-medium text-indigo-700">{campaign.impactText}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDonate(campaign.title)}
                    className="mt-4 w-full py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Heart className="w-3.5 h-3.5 fill-rose-300 text-rose-300" />
                    <span>Support this drive</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 80G Tax Calculator Section */}
      <section className="py-12 bg-slate-100/70">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <TaxCalculator onOpenDonate={onOpenDonate} />
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              Community Voices
            </span>
            <h2 className="mt-2 text-3xl font-black text-slate-900">Lives changed on the ground</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <figure key={item.author} className="bg-slate-50/70 rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <Quote className="w-6 h-6 text-indigo-400" />
                  <blockquote className="mt-3 text-xs sm:text-sm text-slate-700 leading-relaxed italic">
                    "{item.quote}"
                  </blockquote>
                </div>
                <figcaption className="mt-5 flex items-center gap-3 pt-4 border-t border-slate-200/60">
                  <img src={item.image} alt={item.author} className="w-11 h-11 rounded-full object-cover" />
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900">{item.author}</div>
                    <div className="text-[11px] text-slate-500">{item.role}</div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Chapters & Questions Grid */}
      <section className="py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              Where we work
            </span>
            <h2 className="mt-2 text-3xl font-black text-slate-900">Chapters across Uttar Pradesh</h2>
            <div className="mt-6 space-y-4">
              {PROJECT_LOCATIONS.map((place) => (
                <div key={place.city} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">{place.city}</h3>
                      <p className="text-xs font-semibold text-indigo-700 mt-0.5">{place.role}</p>
                      <p className="text-xs text-slate-600 mt-1">{place.activities.join(' · ')}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('about', 'locations')}
              className="mt-5 text-xs font-bold text-indigo-700 inline-flex items-center gap-1 cursor-pointer hover:text-indigo-900"
            >
              <span>View detailed location maps & activities</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              Questions
            </span>
            <h2 className="mt-2 text-3xl font-black text-slate-900 mb-6">Before you give</h2>
            <FaqList items={FAQS.slice(0, 4)} />
          </div>
        </div>
      </section>

      {/* Initiative Detail Modal */}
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

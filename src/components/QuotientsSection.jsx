import React, { useState } from 'react';
import { 
  Heart, 
  ArrowRight, 
  Sparkles
} from 'lucide-react';
import { FOUR_QUOTIENTS } from '../data/foundationData';

export default function QuotientsSection({ onOpenDonate, onNavigate, onOpenDetail }) {
  const [activeTab, setActiveTab] = useState('physical');

  const currentQuotient = FOUR_QUOTIENTS.find((q) => q.id === activeTab) || FOUR_QUOTIENTS[0];

  return (
    <section className="py-20 bg-slate-50 relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 border border-indigo-200 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            Our Holistic Framework
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            The 4-Quotient Social Model
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Karunam addresses human suffering and potential through a balanced integration of Physical, Intellectual, Emotional, and Spiritual dimensions.
          </p>
        </div>

        {/* Quotient Nav Switcher Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-10">
          {FOUR_QUOTIENTS.map((q) => {
            const isActive = activeTab === q.id;
            return (
              <button
                key={q.id}
                onClick={() => setActiveTab(q.id)}
                className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#E87532] to-[#F2A15C] text-[#070808] shadow-[0_10px_28px_rgba(232,117,50,0.3)]'
                    : 'bg-[#111314] text-[#D3CEC5] hover:bg-[#171A1C] border border-white/10 hover:border-[#E87532]/40'
                }`}
              >
                <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-bold ${
                  isActive ? 'bg-[#070808]/15 text-[#070808]' : 'bg-white/[0.06] text-[#F2A15C]'
                }`}>
                  {q.shortCode}
                </span>
                <span>{q.title.split(' ')[0]} {q.title.split(' ')[1]}</span>
              </button>
            );
          })}
        </div>

        {/* Active Quotient Overview Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200/80 mb-10">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${currentQuotient.badgeColor}`}>
                  {currentQuotient.shortCode} Pillar
                </span>
                <h3 className="text-2xl font-black text-slate-900">
                  {currentQuotient.title}
                </h3>
              </div>
              <p className="text-sm font-medium text-slate-500">
                {currentQuotient.subtitle}
              </p>
              <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
                {currentQuotient.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onOpenDonate(currentQuotient.title)}
                className="px-5 py-2.5 rounded-xl bg-[#E87532] hover:bg-[#F2A15C] text-[#070808] text-xs font-bold shadow-md shadow-[#E87532]/20 flex items-center gap-2 cursor-pointer transition-all"
              >
                <Heart className="w-3.5 h-3.5 fill-[#070808] text-[#070808]" />
                <span>Support {currentQuotient.shortCode} Drives</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('activities')}
                className="px-4 py-2.5 rounded-xl bg-[#181A1C] hover:bg-[#222528] border border-white/12 text-[#D3CEC5] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>View All Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Initiatives Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-8">
            {currentQuotient.initiatives.map((init, idx) => (
              <div
                key={idx}
                className="group bg-[#0B0C0D] hover:bg-[#15181B] rounded-2xl border border-white/10 hover:border-[#E87532]/50 hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden"
              >
                {/* Image */}
                <div 
                  className="relative h-48 w-full overflow-hidden bg-slate-200 cursor-pointer"
                  onClick={() => onOpenDetail && onOpenDetail(init, currentQuotient)}
                >
                  <img
                    src={init.image}
                    alt={init.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-slate-950/75 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
                    {init.tag}
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h4 
                      onClick={() => onOpenDetail && onOpenDetail(init, currentQuotient)}
                      className="text-base font-extrabold text-slate-900 group-hover:text-indigo-700 transition-colors cursor-pointer"
                    >
                      {init.title}
                    </h4>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {init.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                    <span className="font-semibold text-indigo-700">
                      {init.stats}
                    </span>
                    <div className="flex items-center gap-2">
                      {onOpenDetail && (
                        <button
                          onClick={() => onOpenDetail(init, currentQuotient)}
                          className="text-xs text-slate-500 hover:text-indigo-600 font-medium cursor-pointer"
                        >
                          Info
                        </button>
                      )}
                      <button
                        onClick={() => onOpenDonate(init.title)}
                        className="text-xs font-bold text-slate-800 hover:text-indigo-600 flex items-center gap-1 group/btn cursor-pointer"
                      >
                        <span>Donate</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
}

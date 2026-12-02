import React from 'react';
import { X, Heart, CheckCircle2, ArrowRight } from 'lucide-react';

export default function InitiativeDetailModal({ initiative, quotient, isOpen, onClose, onOpenDonate }) {
  if (!isOpen || !initiative) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn"
    >
      <div 
        className="relative w-full max-w-2xl bg-[#111314] rounded-3xl shadow-2xl border border-white/15 overflow-hidden max-h-[92vh] flex flex-col text-[#F5F0E8]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hero image with overlay */}
        <div className="relative h-56 sm:h-64 w-full bg-slate-900 overflow-hidden">
          <img
            src={initiative.image}
            alt={initiative.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-6 right-6 text-white">
            <span className="inline-block px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wide bg-indigo-600 text-white mb-2">
              {initiative.tag}
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {initiative.title}
            </h3>
            {quotient && (
              <p className="text-xs text-indigo-200 mt-0.5">
                Pillar: {quotient.title} ({quotient.shortCode})
              </p>
            )}
          </div>
        </div>

        {/* Modal content */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Initiative Overview
            </h4>
            <p className="text-sm text-slate-700 leading-relaxed">
              {initiative.summary}
            </p>
          </div>

          {/* Impact Metric & Field Locations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 space-y-1">
              <span className="text-[11px] font-bold text-indigo-900 uppercase">
                Verified Field Milestone
              </span>
              <div className="text-base font-extrabold text-indigo-700">
                {initiative.stats}
              </div>
              <p className="text-xs text-slate-500">
                Maintained & audited under Karunam's Kanpur & Varanasi ground teams.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-100 space-y-1">
              <span className="text-[11px] font-bold text-amber-900 uppercase">
                Tax Benefit
              </span>
              <div className="text-base font-extrabold text-amber-700">
                Section 80G Certified
              </div>
              <p className="text-xs text-slate-500">
                50% tax exemption for all Indian resident & corporate donors.
              </p>
            </div>
          </div>

          {/* Ground Execution Standards */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              How Karunam Executes This On Ground
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-700">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Zero middlemen: Alumni and registered student volunteers directly purchase raw materials and supplies at wholesale rates.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Dignity-first distribution: Respectful packaging, hot fresh meals, and clean sanitary conditions for every beneficiary.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Traceable reporting: Photographic and digital logs published for donors and trustees.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Modal actions footer */}
        <div className="p-5 border-t border-white/10 bg-[#0B0C0D] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-white/15 hover:bg-white/10 text-[#D3CEC5] text-xs font-semibold cursor-pointer"
          >
            Close
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenDonate(initiative.title);
            }}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#E87532] to-[#F2A15C] hover:brightness-110 text-[#070808] text-xs font-bold shadow-md shadow-[#E87532]/20 flex items-center gap-2 cursor-pointer transition-all"
          >
            <Heart className="w-3.5 h-3.5 fill-[#070808] text-[#070808]" />
            <span>Support This Cause</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { 
  Utensils, 
  GraduationCap, 
  HeartHandshake, 
  ShieldAlert, 
  Users, 
  Award,
  CheckCircle2,
  Building,
  ShieldCheck,
  TrendingUp
} from 'lucide-react';
import { IMPACT_METRICS, FOUNDATION_INFO } from '../data/foundationData';
import { apiService } from '../services/api';

const iconMap = {
  Utensils,
  GraduationCap,
  HeartHandshake,
  ShieldAlert,
  Users,
  Award
};

export default function ImpactStats() {
  const [metrics, setMetrics] = useState(IMPACT_METRICS);

  useEffect(() => {
    let isMounted = true;
    apiService.getImpactMetrics().then((data) => {
      if (isMounted && data && Array.isArray(data) && data.length > 0) {
        setMetrics(data);
      }
    }).catch(() => {});
    return () => { isMounted = false; };
  }, []);
  return (
    <div id="impact" className="relative z-30 mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8 scroll-mt-32">
      {/* Top Trust Pillars Card */}
      <div className="rounded-3xl border border-white/12 bg-[#101214]/95 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-lg sm:p-8">
        
        {/* Founders Badge & Legal Disclaimer */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-8 border-b border-slate-100">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0 text-indigo-700">
              <Building className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-extrabold text-slate-900 tracking-tight">
                IIT BHU & MNNIT Founded
              </h4>
              <p className="text-sm text-slate-500 mt-0.5 leading-relaxed">
                Spearheaded by premier tech institute alumni bringing engineering rigor and accountability to social welfare.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0 text-emerald-700">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-extrabold text-slate-900 tracking-tight">
                Section 80G Tax Exemption
              </h4>
              <p className="text-sm text-slate-500 mt-0.5 leading-relaxed">
                All donations are eligible for 50% tax deductions under the Income Tax Act with instant digital receipts.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0 text-amber-700">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-extrabold text-slate-900 tracking-tight">
                100% Transparent Ground Execution
              </h4>
              <p className="text-sm text-slate-500 mt-0.5 leading-relaxed">
                Direct on-ground deployment in Uttar Pradesh: Bithoor, Kanpur, Varanasi, and Prayagraj communities.
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic Metric Numbers */}
        <div className="pt-8">
          <div className="text-center mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              Measurable Human Impact
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              Transforming Lives Through Compassion
            </h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {metrics.map((metric) => {
              const IconComponent = iconMap[metric.icon] || Award;
              return (
                <div 
                  key={metric.id}
                  className="p-4 rounded-2xl bg-slate-50/80 hover:bg-indigo-50/40 border border-slate-200/60 hover:border-indigo-200 transition-all duration-200 text-center flex flex-col items-center group"
                >
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm border border-slate-200 flex items-center justify-center text-indigo-600 group-hover:scale-110 group-hover:text-indigo-700 transition-transform mb-3">
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <div className="text-2xl sm:text-3xl xl:text-4xl font-black text-slate-900 tracking-tight">
                    {metric.value.toLocaleString('en-IN')}{metric.suffix}
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-slate-600 mt-1 leading-snug">
                    {metric.label}
                  </div>
                  <span className="text-[10px] sm:text-xs font-medium text-indigo-700/80 bg-indigo-50/70 px-1.5 py-0.5 rounded mt-2">
                    {metric.category}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}

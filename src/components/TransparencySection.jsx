import React from 'react';
import { 
  ShieldCheck, 
  CheckCircle2, 
  Award
} from 'lucide-react';

export default function TransparencySection({ onOpenDonate }) {
  const fundAllocations = [
    { label: 'Direct Ground Relief & Initiatives', pct: 88, color: 'bg-emerald-500', text: 'text-emerald-700', bg: 'bg-emerald-50', desc: 'Fresh meals, woolen blankets, psychologist stipends, student study kits, tailoring machinery' },
    { label: 'Logistics & Program Procurement', pct: 8, color: 'bg-indigo-500', text: 'text-indigo-700', bg: 'bg-indigo-50', desc: 'Raw ration transport, mobile relief vans, kitchen fuels, community center maintenance' },
    { label: 'Administration & Volunteer Coordination', pct: 4, color: 'bg-amber-500', text: 'text-amber-700', bg: 'bg-amber-50', desc: 'Accounting, statutory audit compliance, student volunteer logistics. Founders receive ₹0 salary.' }
  ];

  const complianceBadges = [
    { title: '80G Tax Exemption', cert: 'Approved by Income Tax Dept.', note: '50% tax deduction for Indian citizens & companies.' },
    { title: '12A Trust Registration', cert: 'Regd. Under Trust Act', note: 'Non-profit entity recognized under Indian non-profit statutes.' },
    { title: 'IIT & MNNIT Governance', cert: 'Alumni-Governed Ethics', note: 'Engineering precision, institutional transparency, zero founder draw.' },
    { title: 'SBI Verified Bank Account', cert: 'Current Account at Bithoor', note: 'Direct institutional account tied to official UPI kwf964@sbi.' }
  ];

  return (
    <div className="space-y-12">
      {/* Intro Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          Transparency & Financial Governance
        </span>
        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Where Every Rupee Truly Goes
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Founded by alumni of IIT BHU and MNNIT Allahabad, Karunam was designed from day one with radical fiscal transparency, lean operating overhead, and zero compromise on ground impact.
        </p>
      </div>

      {/* Compliance Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {complianceBadges.map((badge) => (
          <div key={badge.title} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h4 className="font-extrabold text-slate-900 text-sm">{badge.title}</h4>
            <div className="text-xs font-semibold text-indigo-700">{badge.cert}</div>
            <p className="text-xs text-slate-500 leading-relaxed">{badge.note}</p>
          </div>
        ))}
      </div>

      {/* Fund Deployment Breakdown */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900">
              Institutional Fund Utilization Ratio
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Statutory allocation benchmarked for maximum on-ground beneficiary delivery.
            </p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-black text-emerald-600">88%</span>
            <span className="text-xs text-slate-500 block font-medium">To Direct Ground Programs</span>
          </div>
        </div>

        {/* Progress Bar Visual */}
        <div className="pt-6 space-y-6">
          <div className="h-4 w-full rounded-full bg-slate-100 overflow-hidden flex">
            <div className="h-full bg-emerald-500" style={{ width: '88%' }} title="88% Direct Ground Relief" />
            <div className="h-full bg-indigo-500" style={{ width: '8%' }} title="8% Logistics & Procurement" />
            <div className="h-full bg-amber-500" style={{ width: '4%' }} title="4% Operations" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {fundAllocations.map((item) => (
              <div key={item.label} className={`p-4 rounded-2xl border border-slate-200/80 ${item.bg}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xl font-black ${item.text}`}>{item.pct}%</span>
                  <span className={`w-3 h-3 rounded-full ${item.color}`} />
                </div>
                <div className="text-xs font-bold text-slate-900">{item.label}</div>
                <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Founder Ethics & Zero-Salary Pledge */}
      <div className="p-6 rounded-3xl bg-indigo-950 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/10 text-indigo-300">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            Founder Accountability Pledge
          </div>
          <h4 className="text-xl font-bold">
            Zero Executive Salary for Founders
          </h4>
          <p className="text-xs text-indigo-200 leading-relaxed">
            The IIT BHU and MNNIT alumni founders maintain their independent professional careers and draw exactly ₹0 in executive salary from Karunam donations. 100% of community contributions serve public welfare.
          </p>
        </div>

        <button
          onClick={onOpenDonate}
          className="px-6 py-3.5 rounded-xl bg-[#E87532] text-[#080909] font-bold text-xs hover:bg-[#F2A15C] shadow-lg cursor-pointer shrink-0 transition-all"
        >
          Support Our Transparent Work
        </button>
      </div>
    </div>
  );
}

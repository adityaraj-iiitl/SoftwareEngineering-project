import React, { useState } from 'react';
import { ShieldCheck, Calculator, ArrowRight, Heart } from 'lucide-react';

export default function TaxCalculator({ onOpenDonate }) {
  const [donationAmount, setDonationAmount] = useState(5000);
  const [taxSlab, setTaxSlab] = useState(30); // 30% slab, 20% slab, etc.

  // Section 80G allows 50% deduction of donation amount from taxable income
  const deductionAmount = Math.round(donationAmount * 0.5);
  // Tax saved = deduction * tax slab% + 4% cess
  const cess = 1.04;
  const taxSaved = Math.round(deductionAmount * (taxSlab / 100) * cess);
  const effectiveCost = Math.max(0, donationAmount - taxSaved);

  const presets = [1200, 2500, 5000, 10000, 25000];

  return (
    <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-indigo-800/60 relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-indigo-800/40">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Section 80G Certified
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Interactive 80G Tax Savings Calculator
            </h3>
            <p className="text-xs text-indigo-200 mt-1">
              Calculate your personal or corporate tax deduction before contributing.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-indigo-300 bg-white/5 border border-white/10 px-3 py-2 rounded-xl">
            <Calculator className="w-4 h-4 text-amber-400" />
            <span>50% Deduction on Taxable Income</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
          {/* Controls Column */}
          <div className="lg:col-span-7 space-y-5">
            {/* Amount Slider & Presets */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-indigo-200 uppercase tracking-wider">
                  Donation Amount
                </label>
                <span className="text-2xl font-black text-amber-400 font-mono">
                  ₹{donationAmount.toLocaleString('en-IN')}
                </span>
              </div>

              <input
                type="range"
                min="500"
                max="50000"
                step="500"
                value={donationAmount}
                onChange={(e) => setDonationAmount(Number(e.target.value))}
                className="w-full h-2 bg-indigo-950 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />

              <div className="flex flex-wrap gap-2 mt-3">
                {presets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDonationAmount(preset)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      donationAmount === preset
                        ? 'bg-amber-400 text-slate-950 font-extrabold shadow-sm'
                        : 'bg-white/10 hover:bg-white/20 text-indigo-100 border border-white/10'
                    }`}
                  >
                    ₹{preset.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>

            {/* Tax Bracket Selector */}
            <div>
              <label className="block text-xs font-bold text-indigo-200 uppercase tracking-wider mb-2">
                Your Income Tax Slab
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { label: '30% Bracket', slab: 30, note: '> ₹15L Income' },
                  { label: '20% Bracket', slab: 20, note: '₹10L - ₹15L' },
                  { label: '10% Bracket', slab: 10, note: '< ₹10L Income' },
                ].map((item) => (
                  <button
                    key={item.slab}
                    type="button"
                    onClick={() => setTaxSlab(item.slab)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      taxSlab === item.slab
                        ? 'bg-indigo-600/60 border-indigo-400 text-white ring-2 ring-indigo-400/30'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <div className="text-xs font-bold">{item.label}</div>
                    <div className="text-[10px] text-indigo-300 mt-0.5">{item.note}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Summary Box */}
          <div className="lg:col-span-5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs pb-2 border-b border-white/10">
                <span className="text-indigo-200">Gross Donation:</span>
                <span className="font-bold text-white font-mono">₹{donationAmount.toLocaleString('en-IN')}</span>
              </div>

              <div className="flex justify-between items-center text-xs pb-2 border-b border-white/10">
                <span className="text-indigo-200">Eligible 80G Deduction (50%):</span>
                <span className="font-bold text-indigo-300 font-mono">₹{deductionAmount.toLocaleString('en-IN')}</span>
              </div>

              <div className="flex justify-between items-center text-xs pb-2 border-b border-white/10">
                <span className="text-emerald-300 font-semibold">Estimated Tax Saved:</span>
                <span className="font-extrabold text-emerald-400 text-sm font-mono">~₹{taxSaved.toLocaleString('en-IN')}</span>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center">
                <div className="text-[11px] text-amber-200 uppercase tracking-wide">
                  Real Net Out-of-Pocket Cost
                </div>
                <div className="text-2xl font-black text-amber-400 mt-0.5 font-mono">
                  ₹{effectiveCost.toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-indigo-200 mt-1">
                  You give ₹{donationAmount.toLocaleString('en-IN')} worth of relief, but it only costs you ₹{effectiveCost.toLocaleString('en-IN')}!
                </div>
              </div>
            </div>

            <button
              onClick={() => onOpenDonate && onOpenDonate(null, donationAmount)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 font-extrabold text-xs shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Heart className="w-4 h-4 fill-slate-950 text-slate-950" />
              <span>Donate ₹{donationAmount.toLocaleString('en-IN')} & Get 80G Receipt</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

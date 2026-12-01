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
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#111313] p-6 text-[#F5F0E8] shadow-[0_24px_80px_rgba(0,0,0,.32)] sm:p-8">
      {/* Decorative background glow */}
      <div className="absolute -right-12 -top-20 h-80 w-80 rounded-full bg-[#E87532]/[0.08] blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-12 h-80 w-80 rounded-full bg-[#F2A15C]/[0.05] blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#E87532]/30 bg-[#E87532]/10 px-3 py-1 text-xs font-bold text-[#F2A15C]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#F2A15C]" />
              Section 80G Certified
            </div>
            <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Interactive 80G Tax Savings Calculator
            </h3>
            <p className="mt-1 text-xs text-[#A5A5A0]">
              Calculate your personal or corporate tax deduction before contributing.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-[#D3CEC5]">
            <Calculator className="h-4 w-4 text-[#F2A15C]" />
            <span>50% Deduction on Taxable Income</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 pt-6 lg:grid-cols-12">
          {/* Controls Column */}
          <div className="lg:col-span-7 space-y-5">
            {/* Amount Slider & Presets */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-[#A5A5A0]">
                  Donation Amount
                </label>
                <span className="font-mono text-2xl font-bold text-[#F2A15C]">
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
                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#080909] accent-[#E87532]"
              />

              <div className="flex flex-wrap gap-2 mt-3">
                {presets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDonationAmount(preset)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      donationAmount === preset
                        ? 'bg-[#E87532] text-[#080909] font-extrabold shadow-sm'
                        : 'border border-white/10 bg-white/[0.04] text-[#D3CEC5] hover:bg-white/[0.08]'
                    }`}
                  >
                    ₹{preset.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>

            {/* Tax Bracket Selector */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#A5A5A0]">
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
                        ? 'border-[#E87532]/70 bg-[#E87532]/10 text-[#F2A15C] ring-2 ring-[#E87532]/15'
                        : 'border-white/10 bg-white/[0.03] text-[#D3CEC5] hover:bg-white/[0.07]'
                    }`}
                  >
                    <div className="text-xs font-bold">{item.label}</div>
                    <div className="mt-0.5 text-[10px] text-[#858680]">{item.note}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Summary Box */}
          <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-white/10 bg-[#080909] p-5 lg:col-span-5">
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs pb-2 border-b border-white/10">
                <span className="text-[#A5A5A0]">Gross Donation:</span>
                <span className="font-bold text-white font-mono">₹{donationAmount.toLocaleString('en-IN')}</span>
              </div>

              <div className="flex justify-between items-center text-xs pb-2 border-b border-white/10">
                <span className="text-[#A5A5A0]">Eligible 80G Deduction (50%):</span>
                <span className="font-mono font-bold text-[#F2A15C]">₹{deductionAmount.toLocaleString('en-IN')}</span>
              </div>

              <div className="flex justify-between items-center text-xs pb-2 border-b border-white/10">
                <span className="text-emerald-300 font-semibold">Estimated Tax Saved:</span>
                <span className="font-extrabold text-emerald-400 text-sm font-mono">~₹{taxSaved.toLocaleString('en-IN')}</span>
              </div>

              <div className="rounded-xl border border-[#E87532]/25 bg-[#E87532]/[0.08] p-3 text-center">
                <div className="text-[11px] uppercase tracking-wide text-[#A5A5A0]">
                  Real Net Out-of-Pocket Cost
                </div>
                <div className="mt-0.5 font-mono text-2xl font-bold text-[#F2A15C]">
                  ₹{effectiveCost.toLocaleString('en-IN')}
                </div>
                <div className="mt-1 text-[10px] text-[#A5A5A0]">
                  You give ₹{donationAmount.toLocaleString('en-IN')} worth of relief, but it only costs you ₹{effectiveCost.toLocaleString('en-IN')}!
                </div>
              </div>
            </div>

            <button
              onClick={() => onOpenDonate && onOpenDonate(null, donationAmount)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E87532] py-3 text-xs font-bold text-[#080909] shadow-lg shadow-[#E87532]/15 transition-all hover:bg-[#F2A15C] cursor-pointer"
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

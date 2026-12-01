import React, { useState } from 'react';
import { 
  Heart, 
  Search, 
  Sparkles, 
  ArrowRight
} from 'lucide-react';
import PageHero from '../components/PageHero';
import InitiativeDetailModal from '../components/InitiativeDetailModal';
import TaxCalculator from '../components/TaxCalculator';
import { ACTIVE_CAMPAIGNS, FOUR_QUOTIENTS } from '../data/foundationData';

function progress(raised, target) {
  return Math.min(100, Math.round((raised / target) * 100));
}

export default function ActivitiesPage({ onOpenDonate }) {
  const [selectedFilter, setSelectedFilter] = useState('all'); // 'all' | 'physical' | 'intelligence' | 'emotional' | 'spiritual'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInitiative, setSelectedInitiative] = useState(null);
  const [selectedQuotient, setSelectedQuotient] = useState(null);

  // Flatten initiatives for filtering & searching
  const allInitiatives = FOUR_QUOTIENTS.flatMap((q) =>
    q.initiatives.map((init) => ({
      ...init,
      quotientId: q.id,
      quotientTitle: q.title,
      quotientShort: q.shortCode,
      badgeColor: q.badgeColor,
    }))
  );

  const filteredInitiatives = allInitiatives.filter((item) => {
    const matchesFilter = selectedFilter === 'all' || item.quotientId === selectedFilter;
    const matchesSearch =
      !searchQuery.trim() ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tag.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleOpenDetail = (initiative, qId) => {
    const parentQ = FOUR_QUOTIENTS.find((q) => q.id === qId);
    setSelectedInitiative(initiative);
    setSelectedQuotient(parentQ);
  };

  return (
    <main>
      <PageHero
        variant="activities"
        eyebrow="Our Activities & 4 Quotients"
        title="Bringing Smiles and Spreading Hopes Across UP"
        subtitle="Addressing invisible social gaps through an integrated 4-Quotient framework: Physical nourishment, Intellectual skills, Emotional healing, and Spiritual grounding."
      />

      <section className="py-16 bg-stone-50 space-y-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          {/* Filter & Search Bar */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200/80 space-y-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              {/* Filter Pills */}
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                <button
                  onClick={() => setSelectedFilter('all')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedFilter === 'all'
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  All Causes ({allInitiatives.length})
                </button>
                {FOUR_QUOTIENTS.map((q) => (
                  <button
                    key={q.id}
                    onClick={() => setSelectedFilter(q.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      selectedFilter === q.id
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    <span>{q.shortCode}</span>
                    <span className="hidden sm:inline">({q.title.split(' ')[0]})</span>
                  </button>
                ))}
              </div>

              {/* Search Box */}
              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search programs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:bg-white"
                />
              </div>
            </div>

            {selectedFilter !== 'all' && (
              <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs text-indigo-700 font-medium">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                <span>
                  Showing {filteredInitiatives.length} initiative(s) under{' '}
                  <strong>{FOUR_QUOTIENTS.find((q) => q.id === selectedFilter)?.title}</strong>
                </span>
              </div>
            )}
          </div>

          {/* Initiatives Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInitiatives.map((init) => (
              <article
                key={init.title}
                className="bg-white rounded-3xl border border-slate-200/80 hover:border-indigo-300 hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col group"
              >
                <div className="relative h-52 w-full overflow-hidden bg-slate-200">
                  <img
                    src={init.image}
                    alt={init.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md text-white">
                      {init.tag}
                    </span>
                    <span className={`text-[11px] font-bold px-2 py-1 rounded-lg border backdrop-blur-md ${init.badgeColor}`}>
                      {init.quotientShort}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-extrabold text-base text-slate-900 group-hover:text-indigo-700 transition-colors">
                      {init.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {init.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <div className="text-xs font-semibold text-indigo-700">
                      {init.stats}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleOpenDetail(init, init.quotientId)}
                        className="text-xs font-semibold text-slate-600 hover:text-indigo-600 flex items-center gap-1 cursor-pointer"
                      >
                        <span>Learn details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenDonate(init.title)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white text-xs font-bold transition-all cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-500" />
                        <span>Donate</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filteredInitiatives.length === 0 && (
            <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
              <p className="text-base font-bold text-slate-700">
                No initiatives found matching "{searchQuery}"
              </p>
              <button
                onClick={() => {
                  setSelectedFilter('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* Active Open Campaigns Section */}
          <div className="pt-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                  Direct Crowdfunding
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                  Open Emergency Drives This Month
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onOpenDonate()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-600/20"
              >
                <Heart className="w-4 h-4 fill-rose-300 text-rose-300" />
                <span>Support Any Drive</span>
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {ACTIVE_CAMPAIGNS.map((campaign) => (
                <article key={campaign.id} className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col">
                  <div className="relative h-48 w-full">
                    <img src={campaign.image} alt={campaign.title} className="w-full h-full object-cover" />
                    <span className="absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-950/80 text-white">
                      {campaign.badge}
                    </span>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h3 className="font-extrabold text-base text-slate-900">{campaign.title}</h3>
                      <p className="mt-2 text-xs text-slate-600 leading-relaxed">{campaign.tagline}</p>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                          <span>₹{campaign.raisedAmount.toLocaleString('en-IN')} raised</span>
                          <span>{progress(campaign.raisedAmount, campaign.targetAmount)}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full"
                            style={{ width: `${progress(campaign.raisedAmount, campaign.targetAmount)}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                          <span>{campaign.donorsCount} contributors</span>
                          <span>Goal: ₹{campaign.targetAmount.toLocaleString('en-IN')}</span>
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-100 text-xs font-semibold text-indigo-900">
                        {campaign.impactText}
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenDonate(campaign.title)}
                        className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/20 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Heart className="w-3.5 h-3.5 fill-rose-300 text-rose-300" />
                        <span>Support This Campaign</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Interactive Tax Calculator */}
          <div className="pt-10">
            <TaxCalculator onOpenDonate={onOpenDonate} />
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

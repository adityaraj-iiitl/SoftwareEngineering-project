const VARIANT_CONFIG = {
  about: {
    image: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1800&q=80',
    accent: 'rgba(232, 117, 50, 0.22)',
    tag: 'Alumni-Led Governance · Since 2021',
  },
  activities: {
    image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1800&q=80',
    accent: 'rgba(242, 161, 92, 0.20)',
    tag: 'PQ · IQ · EQ · SQ Holistic Action',
  },
  involved: {
    image: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1800&q=80',
    accent: 'rgba(217, 78, 40, 0.22)',
    tag: '950+ Student & Alumni Volunteers',
  },
  assistance: {
    image: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1800&q=80',
    accent: 'rgba(232, 117, 50, 0.22)',
    tag: 'Confidential Triage & Direct Aid',
  },
  mentors: {
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1800&q=80',
    accent: 'rgba(242, 161, 92, 0.20)',
    tag: 'AI-Assisted Career & Academic Mentorship',
  },
  contact: {
    image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1800&q=80',
    accent: 'rgba(217, 78, 40, 0.20)',
    tag: 'Bithoor · Kanpur · Varanasi · Prayagraj',
  },
  ai: {
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1800&q=80',
    accent: 'rgba(232, 117, 50, 0.28)',
    tag: 'Authenticated AI Impact Suite',
  },
  beneficiary: {
    image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1800&q=80',
    accent: 'rgba(232, 117, 50, 0.20)',
    tag: 'Live Support Status & Feedback',
  },
  volunteer: {
    image: 'https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?auto=format&fit=crop&w=1800&q=80',
    accent: 'rgba(242, 161, 92, 0.20)',
    tag: 'Field Coordination Workspace',
  },
};

export default function PageHero({ eyebrow, title, subtitle, variant = 'about' }) {
  const cfg = VARIANT_CONFIG[variant] || VARIANT_CONFIG.about;

  return (
    <section className="relative isolate overflow-hidden border-b border-white/10 bg-[#070808] text-[#F5F0E8]">
      {/* Page-specific cinematic background image */}
      <img
        src={cfg.image}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-25 scale-105"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 80% 42%, ${cfg.accent}, transparent 42%), linear-gradient(105deg, rgba(7,8,8,0.96) 0%, rgba(11,12,13,0.88) 55%, rgba(7,8,8,0.92) 100%)`,
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 cinematic-grid-bg opacity-45" />

      <div className="relative mx-auto grid max-w-[1440px] items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1fr)_310px] lg:px-8 lg:py-24">
        <div className="max-w-4xl">
          {eyebrow && (
            <p className="mb-5 inline-flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.26em] text-[#F2A15C] sm:text-xs">
              <span className="h-px w-8 bg-gradient-to-r from-[#E87532] to-[#F2A15C]" aria-hidden="true" />
              {eyebrow}
            </p>
          )}
          <h1 className="max-w-4xl font-editorial text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-[#F5F0E8] sm:text-5xl lg:text-6xl xl:text-[4.25rem]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-5 max-w-3xl text-sm leading-7 text-[#BEB8AE] sm:text-base sm:leading-8 lg:text-lg">
              {subtitle}
            </p>
          )}
        </div>

        <div className="hidden lg:block" aria-hidden="true">
          <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-full border border-[#E87532]/25 bg-[#0E1011]/75 backdrop-blur-md">
            <div className="absolute inset-5 rounded-full border border-white/10" />
            <div className="absolute inset-12 rounded-full border border-dashed border-[#E87532]/25" />
            <div className="absolute h-40 w-40 rounded-full bg-[#E87532]/20 blur-3xl animate-pulse-slow" />
            <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-[#F2A15C]/50 bg-[#111314] shadow-[0_0_70px_rgba(232,117,50,.22)]">
              <span className="font-editorial text-5xl font-semibold text-[#F2A15C]">K</span>
            </div>
            <span className="absolute left-7 top-1/2 h-2 w-2 rounded-full bg-[#F2A15C] shadow-[0_0_16px_#E87532]" />
            <span className="absolute right-10 top-10 h-1.5 w-1.5 rounded-full bg-[#F5F0E8]/70" />
            <span className="absolute bottom-10 left-1/2 h-1.5 w-1.5 rounded-full bg-[#E87532]/70" />
          </div>
          <p className="mt-4 text-center font-mono text-[9px] font-medium uppercase tracking-[0.24em] text-[#8F8D87]">
            {cfg.tag}
          </p>
        </div>
      </div>
    </section>
  );
}

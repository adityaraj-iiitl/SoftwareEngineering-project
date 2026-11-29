export default function PageHero({ eyebrow, title, subtitle }) {
  return (
    <section className="relative overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-slate-950 to-purple-950" />
      <div className="absolute -top-24 -right-16 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl" />
      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        {eyebrow && (
          <p className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase bg-white/10 text-indigo-200 border border-white/15 mb-4">
            {eyebrow}
          </p>
        )}
        <h1 className="text-4xl sm:text-5xl xl:text-6xl font-black tracking-tight leading-tight max-w-4xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-3xl text-base sm:text-lg xl:text-xl text-slate-300 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}

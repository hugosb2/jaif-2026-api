export function ScheduleHeading({ eyebrow: d, title: v, description: f }) {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(180deg,#031f05_0%,#0a3b13_35%,#157522_100%)] pb-14 pt-[112px] sm:pb-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className="absolute -right-16 -top-10 h-64 w-64 rotate-12 rounded-[32px] bg-white/[0.03]" />
        <span className="absolute bottom-8 right-1/4 h-32 w-32 -rotate-6 rounded-[22px] bg-white/[0.04]" />
        <span className="absolute -left-12 bottom-0 h-40 w-40 rotate-[18deg] rounded-[24px] bg-[#031f05]/25" />
        <span className="absolute right-10 top-1/3 h-32 w-32 rounded-full bg-[#41ff3e]/10 blur-2xl" />
      </div>
      <div className="container-if relative">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-gold">{d}</p>
        <h1 className="mt-4 max-w-3xl text-[30px] font-extrabold leading-[1.1] tracking-[-0.01em] text-white sm:text-[40px]">
          {v}
        </h1>
        <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-foam/80 sm:text-[15px]">
          {f}
        </p>
        <span className="mt-6 block h-[3px] w-16 bg-red" />
      </div>
    </section>
  );
}

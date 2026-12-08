import { ArrowRight, CalendarDays, MapPin, Trophy } from "lucide-react";
export function HeroSection({ onChange: d }) {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(180deg,#031f05_0%,#0a3b13_20%,#157522_55%,#2f9e40_78%,#8fc98b_92%,#e1ffe0_100%)] pt-[112px]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className="absolute -left-24 top-28 h-64 w-64 rotate-12 rounded-[30px] bg-white/[0.035]" />
        <span className="absolute left-1/3 top-16 h-36 w-36 -rotate-6 rounded-[22px] bg-white/[0.04]" />
        <span className="absolute -right-12 bottom-1/4 h-72 w-72 -rotate-12 rounded-[36px] bg-[#031f05]/25" />
        <span className="absolute left-10 bottom-8 h-24 w-24 rotate-[18deg] rounded-[16px] bg-white/[0.05]" />
        <span className="absolute right-1/4 top-1/3 h-44 w-44 rounded-full bg-[#41ff3e]/10 blur-3xl" />
      </div>
      <div className="container-if relative">
        <div className="grid items-center gap-10 pb-24 pt-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6 lg:pb-28 lg:pt-10">
          <div className="animate-rise">
            <div className="flex items-center gap-5">
              <img
                src="/marca-jaif-branca-2026.png"
                alt="Logo JAIF 2026"
                className="h-32 w-auto shrink-0"
              />
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-gold">
                  2ª edição · 2026
                </p>
                <p className="mt-2 text-[11px] font-bold uppercase leading-snug tracking-[0.12em] text-foam/80">
                  Jogos Acadêmicos
                  <br />
                  do IF Baiano
                </p>
              </div>
            </div>
            <h1 className="mt-6 text-[42px] font-light leading-[0.98] tracking-[-0.01em] text-foam sm:text-[56px] lg:text-[62px]">
              Central dos jogos
              <span className="mt-3 block w-fit rounded-[5px] bg-red px-3 pb-1 pt-0.5 text-[34px] font-extrabold uppercase leading-[1.05] tracking-[-0.01em] text-white sm:text-[46px] lg:text-[50px]">
                JAIF 2026
              </span>
            </h1>
            <div className="mt-7 max-w-lg">
              <h2 className="border-l-4 border-red pl-3 text-[14px] font-extrabold uppercase leading-snug tracking-[0.01em] text-white sm:text-[15px]">
                2ª edição · Campus Itapetinga
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-foam sm:text-[15px]">
                Competição entre os campi, com protagonismo estudantil em cada disputa e uma
                arquibancada inteira torcendo junto.
              </p>
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={() => {
                  return d("programacao");
                }}
                className="btn-red w-full justify-center sm:w-auto"
              >
                Ver programação
                <ArrowRight size={15} />
              </button>
              <button
                type="button"
                onClick={() => {
                  return d("resultados");
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-[4px] border border-foam/35 px-5 py-3 text-[12px] font-extrabold uppercase tracking-[0.06em] text-foam transition-colors hover:border-foam hover:text-white sm:w-auto"
              >
                <Trophy size={15} />
                Resultados
              </button>
            </div>
            <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-foam">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={13} />
                9, 10 e 11 de dezembro
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={13} />
                Itapetinga · BA
              </span>
            </p>
          </div>
          <div
            className="relative mx-auto w-full max-w-[400px] animate-fade-in lg:max-w-[440px]"
            style={{
              animationDelay: "120ms",
            }}
          >
            <div className="relative rotate-[-2.4deg]">
              <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-[24px] bg-red" />
              <img
                src="/jaif-bg.webp"
                alt="Atleta do IF Baiano disputando prova em pista de atletismo"
                className="relative aspect-[4/5] w-full rounded-[24px] object-cover shadow-[0_40px_80px_-30px_rgba(3,31,5,0.9)]"
              />
              <div className="absolute -left-4 bottom-8 rotate-[3deg] rounded-[5px] bg-gold px-4 py-2.5 shadow-[4px_4px_0_rgba(3,31,5,0.45)]">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-gold-ink">
                  Sede 2026
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

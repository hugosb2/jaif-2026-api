import { MODALITIES } from "../../data/constants";
import { ArrowRight } from "lucide-react";
export function ContactSection({
  onChange: d
}) {
  return <section className="relative overflow-hidden bg-ink py-16 sm:py-20">
      <img
        src="/modalidades/futvolei.webp"
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: "linear-gradient(90deg, rgba(3,31,5,0.97) 0%, rgba(3,31,5,0.92) 44%, rgba(3,31,5,0.64) 78%, rgba(3,31,5,0.5) 100%)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: "linear-gradient(180deg, rgba(3,31,5,0.25) 0%, transparent 38%, rgba(3,31,5,0.5) 100%)" }}
      />
      <div className="container-if relative grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
        <div className="flex flex-col justify-center">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-gold">
            Modalidades
          </p>
          <h2 className="mt-2 text-[26px] font-extrabold leading-tight text-gold sm:text-[32px]">
            Entenda cada modalidade
          </h2>
          <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-foam/80">
            Conheça o formato de cada prova, do futsal ao xadrez, e as regras que valem em quadra,
            na areia e no tabuleiro.
          </p>
          <button type="button" onClick={() => {
          return d("modalidades");
        }} className="btn-gold mt-6 w-fit">
            Conhecer as modalidades
            <ArrowRight size={15} />
          </button>
        </div>
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-[3px] border border-white/15 bg-white/10 px-2.5 py-1 text-[8.5px] font-extrabold uppercase tracking-[0.1em] text-foam/85">
              Programação 2026
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {MODALITIES.map((v, __i) => {
            return <button key={__i} type="button" onClick={() => {
              return d("modalidades");
            }} className="group flex items-center justify-between gap-3 rounded-[5px] border border-white/15 bg-white/5 px-4 py-3 text-left backdrop-blur-sm transition-colors hover:border-gold-bright hover:bg-gold-bright">
                  <span>
                    <span className="block text-[12px] font-bold text-white transition-colors group-hover:text-gold-ink">
                      {v.name}
                    </span>
                    <span className="mt-0.5 block text-[9px] uppercase tracking-[0.1em] text-foam/55 transition-colors group-hover:text-gold-ink">
                      {v.type} · {v.gender}
                    </span>
                  </span>
                  <ArrowRight size={14} className="shrink-0 text-foam/55 transition-colors group-hover:text-gold-ink" />
                </button>;
          })}
          </div>
        </div>
      </div>
    </section>;
}

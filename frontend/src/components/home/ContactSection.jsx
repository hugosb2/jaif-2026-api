import { MODALITIES } from "../../data/constants";
import { ArrowRight } from "lucide-react";
export function ContactSection({
  onChange: d
}) {
  return <section className="bricks py-16">
      <div className="container-if grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-gold">
            Modalidades
          </p>
          <h2 className="mt-2 text-[26px] font-extrabold leading-tight text-gold sm:text-[32px]">
            Entenda cada modalidade
          </h2>
          <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-[#ffdfcc]">
            Sete modalidades e oito provas previstas, entre esportes coletivos e individuais, no
            Campus Itapetinga e em arenas da cidade.
          </p>
          <button type="button" onClick={() => {
          return d("modalidades");
        }} className="btn-gold mt-5">
            Conhecer as modalidades
            <ArrowRight size={15} />
          </button>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {MODALITIES.map((v, __i) => {
          return <button key={__i} type="button" onClick={() => {
            return d("modalidades");
          }} className="group flex items-center justify-between gap-3 rounded-[5px] border border-[#7c3e29] bg-brick-dark px-4 py-3 text-left transition-colors hover:border-gold-bright hover:bg-gold-bright">
                <span>
                  <span className="block text-[12px] font-bold text-[#e3c0b3] group-hover:text-gold-ink">
                    {v.name}
                  </span>
                  <span className="mt-0.5 block text-[9px] uppercase tracking-[0.1em] text-[#b58a76] group-hover:text-gold-ink">
                    {v.type} · {v.gender}
                  </span>
                </span>
                <ArrowRight size={14} className="shrink-0 text-[#b58a76] group-hover:text-gold-ink" />
              </button>;
        })}
        </div>
      </div>
    </section>;
}
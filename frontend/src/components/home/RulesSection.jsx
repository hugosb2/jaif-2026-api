import { OFFICIAL_SITE } from "../../data/constants";
import { ArrowUpRight, CalendarDays, Trophy } from "lucide-react";
export function RulesSection({ onChange: d }) {
  return (
    <section className="dots-field py-16">
      <div className="container-if">
        <div className="text-center">
          <h2 className="text-[26px] font-extrabold uppercase leading-tight text-white sm:text-[34px]">
            Vem torcer no
            <span className="mt-2 inline-block rounded-[5px] bg-red px-3 pb-1 text-white">
              JAIF 2026
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-[14px] leading-relaxed text-white sm:text-[15px]">
            A programação oficial, os resultados de cada prova e a classificação das delegações
            serão publicados nesta central.
          </p>
        </div>
        <div className="mt-9 grid gap-5 md:grid-cols-2">
          <article className="flex flex-col rounded-[5px] bg-white p-6 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-field">
                  Acompanhe
                </p>
                <h3 className="mt-1 text-[17px] font-extrabold text-jungle">Programação oficial</h3>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-mint text-jungle">
                <CalendarDays size={18} />
              </span>
            </div>
            <div className="mt-4 flex items-start gap-2 border-t border-mint pt-4">
              <CalendarDays size={15} className="mt-0.5 shrink-0 text-field" />
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-field">
                  Período dos jogos
                </p>
                <p className="mt-0.5 text-[12px] text-[#40543f]">9, 10 e 11 de novembro de 2026</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                return d("programacao");
              }}
              className="btn-ocean mt-5 w-full"
            >
              Ver programação
            </button>
          </article>
          <article className="flex flex-col rounded-[5px] bg-white p-6 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-field">
                  Resultados
                </p>
                <h3 className="mt-1 text-[17px] font-extrabold text-jungle">Quadro de medalhas</h3>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-mint text-jungle">
                <Trophy size={18} />
              </span>
            </div>
            <div className="mt-4 flex items-start gap-2 border-t border-mint pt-4">
              <Trophy size={15} className="mt-0.5 shrink-0 text-field" />
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-field">
                  Publicação
                </p>
                <p className="mt-0.5 text-[12px] text-[#40543f]">Após as disputas de 2026</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                return d("resultados");
              }}
              className="btn-ocean mt-5 w-full"
            >
              Ver resultados
            </button>
          </article>
        </div>
        <div className="mt-8 text-center">
          <a href={OFFICIAL_SITE.source} target="_blank" rel="noreferrer" className="btn-gold">
            Portal do IF Baiano
            <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
    </section>
  );
}

import { OFFICIAL_SITE } from "../../data/constants";
import { Reveal } from "../Reveal";
import { ArrowUpRight, Trophy } from "lucide-react";
export function SchedulePreviewSection() {
  return <section className="relative overflow-hidden bg-mint py-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className="absolute -right-24 top-6 h-64 w-64 rounded-full border-[26px] border-white/25" />
        <span className="absolute -left-20 bottom-0 h-48 w-48 rotate-12 rounded-[28px] bg-white/20" />
      </div>
      <div className="container-if relative grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="eyebrow">O evento</p>
          <h2 className="section-title mt-2">Sobre o JAIF</h2>
          <span className="mt-4 block h-[3px] w-16 bg-red" />
          <div className="prose-if mt-5 space-y-3">
            <p>
              Os Jogos Acadêmicos do IF Baiano reúnem estudantes dos cursos superiores e
              subsequentes dos campi do Instituto. Em 2026, a segunda edição acontece no Campus
              Itapetinga, nos dias 9, 10 e 11 de novembro.
            </p>
            <p>
              O evento nasceu para ampliar os espaços de convivência, fortalecer a integração entre
              os campi e valorizar o protagonismo estudantil por meio do esporte.
            </p>
          </div>
          <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
            {["Dezoito campi do Instituto", "Sete modalidades", "Oito provas previstas", "Três dias de disputa"].map((d, __i) => {
            return <li key={__i} className="flex items-center gap-2.5 text-[13px] font-semibold text-jungle">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-red" />
                  {d}
                </li>;
          })}
          </ul>
          <a href={OFFICIAL_SITE.source} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.06em] text-jungle underline decoration-red/50 decoration-2 underline-offset-4 transition-colors hover:text-red">
            Portal do IF Baiano
            <ArrowUpRight size={14} />
          </a>
        </div>
        <Reveal delay={100}>
          <div className="rotate-[1.2deg] rounded-[5px] bg-white p-6 shadow-panel">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-stone">
                  Jogos Acadêmicos do IF Baiano
                </p>
                <p className="mt-2 text-[22px] font-extrabold leading-tight text-jungle">
                  Campus Itapetinga
                </p>
                <p className="mt-1 text-[12px] text-stone">Itapetinga — Bahia</p>
              </div>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[5px] bg-mint text-jungle">
                <Trophy size={22} />
              </span>
            </div>
            <div className="my-5 border-t border-dotted border-[#a3cfa4]" />
            <dl className="space-y-3 text-[12px]">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-stone">Período</dt>
                <dd className="font-bold text-jungle">9, 10 e 11 de novembro</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-stone">Edição</dt>
                <dd className="font-bold text-jungle">2ª · 2026</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-stone">Campi participantes</dt>
                <dd className="font-bold text-jungle">18</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-stone">Provas previstas</dt>
                <dd className="font-bold text-jungle">8</dd>
              </div>
            </dl>
            <div className="mt-6 rounded-[4px] bg-red px-4 py-2.5 text-center text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-white">
              Esporte, integração e protagonismo
            </div>
          </div>
        </Reveal>
      </div>
    </section>;
}
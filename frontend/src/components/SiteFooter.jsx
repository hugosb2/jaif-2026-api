import { OFFICIAL_SITE } from "../data/constants";
import { SITE_TABS } from "../data/navigation";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
export function SiteFooter({
  onChange: d
}) {
  return <footer className="bg-ink text-foam">
      <div className="container-if grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.25fr_0.65fr_1fr]">
        <div>
          <img src="/marca-jaif-2026.png" alt="JAIF 2026 — Jogos Acadêmicos do IF Baiano" className="h-12 w-auto" />
          <p className="mt-4 max-w-xs text-[12.5px] leading-relaxed text-foam/65">
            Central dos Jogos Acadêmicos do IF Baiano. Esporte, integração e protagonismo estudantil
            entre os campi do Instituto.
          </p>
        </div>
        <div>
          <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-[#9cd19a]">
            Navegue
          </p>
          <ul className="mt-4 space-y-2.5">
            {SITE_TABS.map((v, __i) => {
            return <li key={__i}>
                  <button type="button" onClick={() => {
                return d(v.id);
              }} className="text-[12px] font-semibold text-foam/75 transition-colors hover:text-white hover:underline">
                    {v.label}
                  </button>
                </li>;
          })}
          </ul>
        </div>
        <div>
          <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-[#9cd19a]">
            Edição 2026
          </p>
          <ul className="mt-4 space-y-2.5 text-[12px] text-foam/75">
            <li className="flex items-center gap-2">
              <CalendarDays size={13} className="text-gold" />
              9, 10 e 11 de dezembro de 2026
            </li>
            <li className="flex items-center gap-2">
              <MapPin size={13} className="text-gold" />
              Itapetinga — Bahia
            </li>
            <li className="pt-1">
              <a href={OFFICIAL_SITE.source} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-bold text-white underline decoration-gold/60 decoration-2 underline-offset-4 hover:text-gold">
                Portal do IF Baiano
                <ArrowUpRight size={12} />
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-if py-8">
          <div className="flex items-center justify-between gap-6 lg:hidden">
            <div>
              <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-foam/45">
                Realização
              </p>
              <img src="/ifbaiano-branco.png" alt="Instituto Federal de Educação, Ciência e Tecnologia Baiano" className="mt-3 h-10 w-auto" />
            </div>
            <img src="/ldpi-branco.png" alt="LDPI — Laboratório de Desenvolvimento, Pesquisa e Informação" className="h-11 w-auto" />
          </div>
          <div className="mt-5 lg:hidden">
            <div className="flex items-center gap-3">
              <img src="/si-branco.png" alt="Sistemas de Informação" className="h-14 w-auto" />
              <p className="text-[11px] leading-relaxed text-foam/55">
                Bacharelado em Sistemas de Informação
                <br />
                Campus Itapetinga
                <br />
                IF Baiano · JAIF 2026
              </p>
            </div>
          </div>
          <div className="hidden items-center gap-8 lg:flex">
            <div className="flex-1">
              <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-foam/45">
                Realização
              </p>
              <img src="/ifbaiano-branco.png" alt="Instituto Federal de Educação, Ciência e Tecnologia Baiano" className="mt-3 h-10 w-auto" />
            </div>
            <img src="/ldpi-branco.png" alt="LDPI — Laboratório de Desenvolvimento, Pesquisa e Informação" className="h-12 w-auto" />
            <div className="flex flex-1 items-center justify-end gap-3">
              <img src="/si-branco.png" alt="Sistemas de Informação" className="h-12 w-auto" />
              <p className="text-right text-[11px] leading-relaxed text-foam/55">
                Bacharelado em Sistemas de Informação
                <br />
                Campus Itapetinga
                <br />
                IF Baiano · JAIF 2026
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-if flex flex-col gap-2 py-5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-foam/40 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Instituto Federal Baiano · JAIF</span>
          <span>Central dos Jogos · 2ª edição</span>
        </div>
      </div>
    </footer>;
}
import { OFFICIAL_SITE } from "../data/constants";
import { SITE_TABS } from "../data/navigation";
import { ArrowUpRight, CalendarDays, MapPin, Trophy } from "lucide-react";
export function SiteFooter({
  onChange: d
}) {
  return <footer className="bg-ink text-foam">
      <div className="container-if grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.25fr_0.65fr_1fr]">
        <div>
          <img src="/logo.png" alt="JAIF — Jogos Acadêmicos do IF Baiano" className="h-10 w-auto brightness-0 invert" />
          <p className="mt-4 max-w-xs text-[12.5px] leading-relaxed text-foam/65">
            Central dos Jogos Acadêmicos do IF Baiano. Esporte, integração e protagonismo estudantil
            entre os campi do Instituto.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-[4px] border border-white/15 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.14em] text-foam/70">
            <MapPin size={12} />
            Campus Itapetinga · BA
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
              9, 10 e 11 de novembro de 2026
            </li>
            <li className="flex items-center gap-2">
              <MapPin size={13} className="text-gold" />
              Itapetinga — Bahia
            </li>
            <li className="flex items-center gap-2">
              <Trophy size={13} className="text-gold" />
              2ª edição · 18 campi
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
        <div className="container-if flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-foam/45">
              Realização
            </p>
            <div className="mt-3">
              <img src="/ifbaiano-branco.png" alt="Instituto Federal de Educação, Ciência e Tecnologia Baiano" className="h-10 w-auto" />
            </div>
          </div>
          <p className="max-w-xs text-[11px] leading-relaxed text-foam/55 sm:text-right">
            Instituto Federal de Educação, Ciência e Tecnologia Baiano — Ministério da Educação.
          </p>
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
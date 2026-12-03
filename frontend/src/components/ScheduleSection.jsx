import { INITIAL_MATCHES, OFFICIAL_SITE, VENUES } from "../data/constants";
import { SCHEDULE_DAYS } from "../data/navigation";
import { request } from "../lib/api";
import { MatchCard } from "./MatchCard";
import { ScheduleHeading } from "./ScheduleHeading";
import { ArrowUpRight, CalendarDays, Clock, LoaderCircle } from "lucide-react";
import React, { Fragment } from "react";
export function ScheduleSection() {
  const [d, v] = React.useState("09/12"),
    [f, R] = React.useState(null),
    [I, T] = React.useState(!0);
  React.useEffect(() => {
    let M = !0;
    request("/public/schedule").then(z => {
      if (!M) {
        return;
      }
      const L = {
        "09/12": [],
        "10/12": [],
        "11/12": []
      };
      for (const _ of z.matches) L[_.day] && L[_.day].push(_);
      R(L);
    }).catch(() => {
      M && R(null);
    }).finally(() => {
      M && T(!1);
    });
    return () => {
      M = !1;
    };
  }, []);
  const E = f ? f[d] || [] : INITIAL_MATCHES[d] || [],
    S = SCHEDULE_DAYS.find(M => {
      return M.id === d;
    }),
    F = !!(f && Object.values(f).some(M => {
      return M.length > 0;
    }));
  return <Fragment>
      <ScheduleHeading eyebrow="Programação" title="Partidas e agenda" description={F ? "Confira dias, horários, confrontos e locais das partidas da edição de 2026, no Campus Itapetinga." : "A programação oficial da edição de 2026 será divulgada em breve. Os jogos acontecem nos dias 9, 10 e 11 de dezembro, no Campus Itapetinga."} />
      <div className="bg-wash py-12 sm:py-14">
        <div className="container-if">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {SCHEDULE_DAYS.map((M, __i) => {
              return <button key={__i} type="button" onClick={() => {
                return v(M.id);
              }} aria-pressed={d === M.id} className={"rounded-[5px] border px-4 py-2.5 text-[11px] font-extrabold uppercase tracking-[0.06em] transition-colors " + (d === M.id ? "border-gold-bright bg-gold text-gold-ink" : "border-sage bg-white text-jungle hover:border-field")}>
                    {M.label}
                  </button>;
            })}
            </div>
            <p className="text-[12px] text-stone">{S.long}</p>
          </div>
          {I ? <div className="mt-6 flex items-center justify-center rounded-[5px] bg-white py-16 shadow-soft">
              <LoaderCircle size={22} className="animate-spin text-field" />
            </div> : E.length === 0 ? F ? <div className="mt-6 overflow-hidden rounded-[5px] bg-white shadow-card">
                <div className="h-1.5 bg-gold" />
                <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[5px] bg-mint text-jungle">
                      <Clock size={22} />
                    </span>
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-field">
                        Edição 2026
                      </p>
                      <p className="mt-1 text-[18px] font-extrabold text-jungle">
                        Sem partidas neste dia
                      </p>
                      <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-[#40543f]">
                        A programação deste dia ainda não foi publicada. Consulte os outros dias
                        para acompanhar os jogos já confirmados.
                      </p>
                    </div>
                  </div>
                </div>
              </div> : <div className="mt-6 overflow-hidden rounded-[5px] bg-white shadow-card">
                <div className="h-1.5 bg-red" />
                <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[5px] bg-mint text-jungle">
                      <CalendarDays size={22} />
                    </span>
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-red">
                        Edição 2026
                      </p>
                      <p className="mt-1 text-[18px] font-extrabold text-jungle">
                        Programação em breve
                      </p>
                      <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-[#40543f]">
                        A organização ainda não divulgou horários e confrontos. Esta página será
                        atualizada assim que a tabela oficial for publicada.
                      </p>
                    </div>
                  </div>
                  <a href={OFFICIAL_SITE.source} target="_blank" rel="noreferrer" className="btn-ocean shrink-0">
                    Acompanhar o portal
                  </a>
                </div>
                <div className="grid gap-px border-t border-mint bg-mint sm:grid-cols-3">
                  <div className="bg-[#f7fff6] p-5">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-field">
                      Abertura
                    </p>
                    <p className="mt-1 text-[13px] font-bold text-jungle">9 de dezembro</p>
                  </div>
                  <div className="bg-[#f7fff6] p-5">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-field">
                      Disputas
                    </p>
                    <p className="mt-1 text-[13px] font-bold text-jungle">10 de dezembro</p>
                  </div>
                  <div className="bg-[#f7fff6] p-5">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-field">
                      Finais
                    </p>
                    <p className="mt-1 text-[13px] font-bold text-jungle">11 de dezembro</p>
                  </div>
                </div>
              </div> : <div className="mt-6 space-y-3">
              {E.map((M, z) => {
            return <div key={z} className="animate-rise" style={{
              animationDelay: Math.min(z, 8) * 45 + "ms"
            }}>
                    <MatchCard match={M} />
                  </div>;
          })}
            </div>}
          <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_0.9fr]">
            <div className="rounded-[5px] bg-white p-5 shadow-soft">
              <h2 className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-jungle">
                Locais e datas
              </h2>
              <ul className="mt-2 divide-y divide-mint">
                {VENUES.map((M, __i) => {
                return <li key={__i} className="flex items-start justify-between gap-4 py-2.5">
                      <span className="text-[12px] font-bold text-jungle">{M.name}</span>
                      <span className="max-w-[55%] text-right text-[11px] text-stone">
                        {M.note}
                      </span>
                    </li>;
              })}
              </ul>
            </div>
            <div className="rounded-[5px] border-l-4 border-gold bg-white p-5 shadow-soft">
              <h2 className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-jungle">
                Como acompanhar
              </h2>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[#40543f]">
                A tabela oficial é publicada pela organização e replicada nesta central, com
                horários, confrontos e locais de cada partida.
              </p>
              <a href={OFFICIAL_SITE.source} target="_blank" rel="noreferrer" className="btn-ocean mt-4">
                Portal do IF Baiano
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </Fragment>;
}
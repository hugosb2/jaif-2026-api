import { CAMPUS_NAMES } from "../data/constants";
import { request } from "../lib/api";
import { Reveal } from "./Reveal";
import { ScheduleHeading } from "./ScheduleHeading";
import { ArrowRight, MapPin } from "lucide-react";
import React, { Fragment } from "react";
export function DelegationsSection({
  onChange: d
}) {
  const [v, f] = React.useState(null);
  React.useEffect(() => {
    let S = !0;
    request("/public/campuses").then(F => {
      S && f(F.campuses.filter(M => {
        return M.status !== "inactive";
      }));
    }).catch(() => {
      S && f(null);
    });
    return () => {
      S = !1;
    };
  }, []);
  const R = v || CAMPUS_NAMES.map((S, F) => {
      return {
        id: "static-" + F,
        name: S,
        status: "pending"
      };
    }),
    I = R.filter(S => {
      return S.status === "confirmed";
    }).length,
    T = R.filter(S => {
      return S.status === "pending";
    }).length,
    E = R.length > 0 && T === 0;
  return <Fragment>
      <ScheduleHeading eyebrow="Delegações" title="Os campi nos jogos" description="Dezoito campi do IF Baiano podem participar da edição de 2026. A participação de cada delegação será confirmada pela organização dos jogos." />
      <div className="bg-wash py-12 sm:py-14">
        <div className="container-if">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Campi do Instituto</p>
              <h2 className="section-title mt-2">As {R.length} delegações</h2>
            </div>
            <span className={"rounded-[4px] border bg-white px-3 py-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.1em] " + (E ? "border-field text-field" : "border-sage text-jungle")}>
              {E ? "Participação confirmada" : "Participação a confirmar"}
            </span>
          </div>
          {R.length === 0 ? <div className="mt-6 rounded-[5px] border border-dashed border-sage bg-white p-8 text-center shadow-soft">
              <MapPin size={24} className="mx-auto text-field" />
              <p className="mt-3 text-[15px] font-extrabold text-jungle">Delegações em definição</p>
              <p className="mx-auto mt-1 max-w-md text-[12px] leading-relaxed text-stone">
                A organização ainda não publicou a lista de campi participantes desta edição.
              </p>
            </div> : <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {R.map((S, F) => {
            const M = S.status === "confirmed";
            return <Reveal key={F} delay={Math.min(F, 8) * 45} className="h-full">
                    <article className="relative flex h-full flex-col overflow-hidden rounded-[5px] bg-[linear-gradient(160deg,#194918,#227a30)] p-5 text-white shadow-card">
                      <MapPin aria-hidden="true" size={72} className="pointer-events-none absolute -right-2 -top-2 text-white/[0.06]" />
                      <p className="relative text-[9px] font-extrabold uppercase tracking-[0.16em] text-foam/60">
                        Delegação 2026
                      </p>
                      <h3 className="relative mt-2 text-[17px] font-extrabold uppercase leading-tight">
                        {S.name}
                      </h3>
                      <div className="relative mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                        <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-foam/50">
                          IF Baiano · Bahia
                        </span>
                        <span className={"rounded-[3px] px-2 py-0.5 text-[8.5px] font-extrabold uppercase tracking-[0.06em] " + (M ? "bg-gold text-gold-ink" : "bg-white/10 text-foam/80")}>
                          {M ? "Confirmada" : "A confirmar"}
                        </span>
                      </div>
                    </article>
                  </Reveal>;
          })}
            </div>}
          <p className="mt-4 text-[10.5px] leading-relaxed text-stone">
            Lista dos campi do Instituto Federal Baiano. {I} confirmação(ões) de participação
            registrada(s).
          </p>
          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-[5px] border-l-4 border-gold bg-white p-5 shadow-soft sm:flex-row sm:items-center">
            <p className="text-[12.5px] leading-relaxed text-[#40543f]">
              <span className="font-extrabold text-jungle">Classificação de 2026.</span> O quadro de
              medalhas e a campanha de cada campus serão publicados após os jogos.
            </p>
            <button type="button" onClick={() => {
            return d("resultados");
          }} className="btn-ocean w-full shrink-0 justify-center sm:w-auto">
              Ver resultados
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </Fragment>;
}
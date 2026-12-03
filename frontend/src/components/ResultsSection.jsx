import { OFFICIAL_SITE } from "../data/constants";
import { request } from "../lib/api";
import { ScheduleHeading } from "./ScheduleHeading";
import { ArrowRight, ArrowUpRight, LoaderCircle, Medal, Medal as MedalIcon, Trophy, Trophy as TrophyIcon, Users as UsersIcon } from "lucide-react";
import React, { Fragment } from "react";
export function ResultsSection({
  onChange: d
}) {
  const [v, f] = React.useState(null),
    [R, I] = React.useState(!0);
  React.useEffect(() => {
    let z = !0;
    request("/public/results").then(L => {
      z && f(L);
    }).catch(() => {
      z && f(null);
    }).finally(() => {
      z && I(!1);
    });
    return () => {
      z = !1;
    };
  }, []);
  const T = v ? v.standings : [],
    E = v ? v.podiums : [],
    S = T.length > 0 || E.length > 0,
    F = T.reduce((z, L) => {
      return z + L.total;
    }, 0),
    M = E.reduce((z, L) => {
      return z + L.places.length;
    }, 0);
  return <Fragment>
      <ScheduleHeading eyebrow="Resultados" title="Resultados dos jogos" description={S ? "Confira o quadro de medalhas e os pódios por modalidade da edição de 2026, atualizados pela organização dos jogos." : "Os resultados da edição de 2026 serão publicados após o encerramento das disputas, com quadro de medalhas, pódios por modalidade e classificação geral."} />
      <div className="bg-wash py-12 sm:py-14">
        <div className="container-if">
          {R ? <div className="flex items-center justify-center rounded-[5px] bg-white py-20 shadow-soft">
              <LoaderCircle size={22} className="animate-spin text-field" />
            </div> : S ? <Fragment>
              <div className="grid gap-3 sm:grid-cols-3">
                {[{
              label: "Campi com medalha",
              value: T.length,
              icon: UsersIcon
            }, {
              label: "Medalhas distribuídas",
              value: F,
              icon: MedalIcon
            }, {
              label: "Pódios registrados",
              value: M,
              icon: TrophyIcon
            }].map((z, __i) => {
              const L = z.icon;
              return <div key={__i} className="rounded-[5px] bg-white p-5 shadow-soft">
                      <span className="flex h-9 w-9 items-center justify-center rounded-[4px] bg-mint text-jungle">
                        <L size={16} />
                      </span>
                      <p className="mt-3 text-[26px] font-extrabold leading-none text-jungle">
                        {z.value}
                      </p>
                      <p className="mt-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#40543f]">
                        {z.label}
                      </p>
                    </div>;
            })}
              </div>
              <div className="mt-5 overflow-hidden rounded-[5px] bg-white shadow-card">
                <div className="h-1.5 bg-gold" />
                <div className="flex flex-wrap items-end justify-between gap-3 border-b border-mint px-5 py-4 sm:px-6">
                  <div>
                    <p className="eyebrow">Classificação geral</p>
                    <h2 className="mt-1 text-[20px] font-extrabold leading-tight text-jungle">
                      Quadro de medalhas
                    </h2>
                  </div>
                  <span className="rounded-[3px] border border-sage bg-[#fbfff9] px-2.5 py-1 text-[8.5px] font-extrabold uppercase tracking-[0.08em] text-stone">
                    Atualizado pela organização
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left">
                    <thead className="bg-[#f7fff6]">
                      <tr className="border-b border-mint text-[8.5px] font-extrabold uppercase tracking-[0.08em] text-stone">
                        <th className="px-5 py-3 font-extrabold">Pos.</th>
                        <th className="px-3 py-3 font-extrabold">Campus</th>
                        <th className="px-3 py-3 text-center font-extrabold">
                          <span className="inline-flex items-center justify-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-[#edc175]" />
                            Ouro
                          </span>
                        </th>
                        <th className="px-3 py-3 text-center font-extrabold">
                          <span className="inline-flex items-center justify-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-[#c9d1cb]" />
                            Prata
                          </span>
                        </th>
                        <th className="px-3 py-3 text-center font-extrabold">
                          <span className="inline-flex items-center justify-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-[#c49a6c]" />
                            Bronze
                          </span>
                        </th>
                        <th className="px-5 py-3 text-center font-extrabold">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-mint">
                      {T.map((z, L) => {
                    const _ = L === 0 ? "bg-gold/25 text-gold-ink" : L === 1 ? "bg-[#eef1ec] text-stone" : L === 2 ? "bg-[#f4e4d4] text-[#693624]" : "bg-mint text-jungle";
                    return <tr key={L} className={L < 3 ? "bg-[#fbfff9]" : ""}>
                            <td className="px-5 py-3">
                              <span className={"flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-extrabold " + _}>
                                {L + 1}
                              </span>
                            </td>
                            <td className="px-3 py-3 text-[12.5px] font-extrabold text-jungle">
                              {z.campus}
                            </td>
                            <td className="px-3 py-3 text-center text-[12px] font-bold text-[#40543f]">
                              {z.gold}
                            </td>
                            <td className="px-3 py-3 text-center text-[12px] font-bold text-[#40543f]">
                              {z.silver}
                            </td>
                            <td className="px-3 py-3 text-center text-[12px] font-bold text-[#40543f]">
                              {z.bronze}
                            </td>
                            <td className="px-5 py-3 text-center">
                              <span className="inline-flex min-w-7 justify-center rounded-[3px] bg-ink px-2 py-0.5 text-[11px] font-extrabold text-white">
                                {z.total}
                              </span>
                            </td>
                          </tr>;
                  })}
                    </tbody>
                  </table>
                </div>
                <div className="border-t border-mint bg-[#f7fff6] px-5 py-3 text-[10px] leading-relaxed text-stone">
                  Critério de classificação: ouro, prata e bronze. O campus com melhor campanha
                  recebe o troféu de campeão geral.
                </div>
              </div>
              {E.length > 0 ? <section className="mt-8">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="eyebrow">Por modalidade</p>
                      <h2 className="section-title mt-2">Pódios de 2026</h2>
                    </div>
                    <p className="text-[11px] text-stone">Primeiro, segundo e terceiro lugares</p>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {E.map((z, __i) => {
                return <article key={__i} className="overflow-hidden rounded-[5px] bg-white shadow-soft">
                          <div className="flex items-center justify-between gap-2 border-b border-mint bg-[#f7fff6] px-4 py-3">
                            <h3 className="text-[12px] font-extrabold text-jungle">{z.modality}</h3>
                            <Trophy size={15} className="shrink-0 text-gold-bright" />
                          </div>
                          <ol className="divide-y divide-mint">
                            {[1, 2, 3].map((L, __i) => {
                      const _ = z.places.find(W => {
                        return W.position === L;
                      });
                      return <li key={__i} className="flex items-center gap-3 px-4 py-2.5">
                                  <span className={"flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold " + (L === 1 ? "bg-gold/25 text-gold-ink" : L === 2 ? "bg-[#eef1ec] text-stone" : "bg-[#f4e4d4] text-[#693624]")}>
                                    {L}º
                                  </span>
                                  <span className={"min-w-0 flex-1 truncate text-[11.5px] " + (_ ? "font-bold text-jungle" : "text-stone/60")}>
                                    {_ ? _.campus : "A definir"}
                                  </span>
                                  {_ && L === 1 ? <Medal size={13} className="shrink-0 text-gold-bright" /> : null}
                                </li>;
                    })}
                          </ol>
                        </article>;
              })}
                  </div>
                </section> : null}
              <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[5px] border-l-4 border-gold bg-white p-5 shadow-soft sm:flex-row sm:items-center sm:p-6">
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-field">
                    Calendário completo
                  </p>
                  <p className="mt-1 max-w-xl text-[12.5px] leading-relaxed text-[#40543f]">
                    Confira os dias, horários e locais das partidas que definiram o quadro de
                    medalhas de 2026.
                  </p>
                </div>
                <button type="button" onClick={() => {
              return d("programacao");
            }} className="btn-ocean w-full shrink-0 justify-center sm:w-auto">
                  Ver programação
                  <ArrowRight size={14} />
                </button>
              </div>
            </Fragment> : <Fragment>
              <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
                <article className="relative overflow-hidden rounded-[5px] bg-[linear-gradient(120deg,#031f05_0%,#0a3b13_60%,#194918_100%)] p-6 text-white shadow-panel sm:p-8">
                  <div aria-hidden="true" className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[20px] border-white/5" />
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-gold">
                    Edição 2026
                  </p>
                  <h2 className="mt-2 text-[24px] font-extrabold leading-tight sm:text-[28px]">
                    Resultados em breve
                  </h2>
                  <p className="mt-2 max-w-md text-[13px] leading-relaxed text-foam/80">
                    O quadro de medalhas, os pódios por modalidade e a classificação geral serão
                    publicados após as disputas de 9, 10 e 11 de novembro, no Campus Itapetinga.
                  </p>
                  <a href={OFFICIAL_SITE.source} target="_blank" rel="noreferrer" className="btn-gold mt-6">
                    Portal do IF Baiano
                    <ArrowUpRight size={14} />
                  </a>
                  <div className="relative mt-8 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
                    {[["09 nov", "Abertura"], ["10 nov", "Disputas"], ["11 nov", "Finais"]].map(([z, L], __i) => {
                  return <div key={__i}>
                          <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-gold">
                            {z}
                          </p>
                          <p className="mt-0.5 text-[11px] font-semibold text-foam/85">{L}</p>
                        </div>;
                })}
                  </div>
                </article>
                <article className="flex flex-col rounded-[5px] bg-white p-6 shadow-panel sm:p-7">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-field">
                        Publicação
                      </p>
                      <h2 className="mt-1 text-[19px] font-extrabold leading-tight text-jungle">
                        O que será publicado
                      </h2>
                    </div>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] bg-mint text-jungle">
                      <Trophy size={20} />
                    </span>
                  </div>
                  <ul className="mt-4 divide-y divide-mint">
                    {[{
                  icon: TrophyIcon,
                  title: "Quadro de medalhas",
                  text: "Ouro, prata e bronze por campus, com total de medalhas."
                }, {
                  icon: MedalIcon,
                  title: "Pódios por modalidade",
                  text: "Primeiro, segundo e terceiro lugar em cada prova."
                }, {
                  icon: UsersIcon,
                  title: "Classificação geral",
                  text: "Troféu de campeão geral para o campus com melhor campanha."
                }].map((z, __i) => {
                  const L = z.icon;
                  return <li key={__i} className="flex gap-3 py-3">
                          <L size={16} className="mt-0.5 shrink-0 text-gold-bright" />
                          <div>
                            <p className="text-[12.5px] font-extrabold text-jungle">{z.title}</p>
                            <p className="mt-0.5 text-[11px] leading-relaxed text-stone">
                              {z.text}
                            </p>
                          </div>
                        </li>;
                })}
                  </ul>
                  <p className="mt-auto pt-4 text-[10px] uppercase tracking-[0.08em] text-stone">
                    Publicação após o encerramento dos jogos
                  </p>
                </article>
              </div>
              <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[5px] border-l-4 border-gold bg-white p-5 shadow-soft sm:flex-row sm:items-center sm:p-6">
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-field">
                    Critério de classificação
                  </p>
                  <p className="mt-1 max-w-xl text-[12.5px] leading-relaxed text-[#40543f]">
                    O quadro é ordenado por ouro, prata e bronze. O campus com melhor campanha
                    recebe o troféu de campeão geral.
                  </p>
                </div>
                <button type="button" onClick={() => {
              return d("programacao");
            }} className="btn-ocean w-full shrink-0 justify-center sm:w-auto">
                  Ver programação
                  <ArrowRight size={14} />
                </button>
              </div>
            </Fragment>}
        </div>
      </div>
    </Fragment>;
}
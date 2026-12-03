import { DAYS, DAY_LABELS, MODALITIES, cardStrong, inputClass } from "../../data/constants";
import { request } from "../../lib/api";
import { Field } from "../Field";
import { MatchStatusBadge } from "../MatchStatusBadge";
import { CalendarDays, CircleAlert, LoaderCircle, MapPin, Pencil, Plus, RefreshCw, Save, Trash2, X } from "lucide-react";
import React from "react";
function createEmptyMatch() {
  return {
    day: DAYS[0],
    time: "08:00",
    sport: MODALITIES[0].name,
    phase: "",
    teamA: "",
    teamB: "",
    venue: "Campus Itapetinga",
    status: "scheduled",
    scoreA: "",
    scoreB: ""
  };
}
export function SchedulePanel({
  notify: d
}) {
  const [v, f] = React.useState([]),
    [R, I] = React.useState([]),
    [T, E] = React.useState(!0),
    [S, F] = React.useState(""),
    [M, z] = React.useState(0),
    [L, _] = React.useState(!1),
    [W, K] = React.useState(null),
    [D, setDraft] = React.useState(createEmptyMatch()),
    [ze, xe] = React.useState(""),
    [oe, ue] = React.useState(!1),
    [_e, ve] = React.useState(null);
  React.useEffect(() => {
    let h = !0;
    E(!0);
    F("");
    Promise.all([request("/admin/matches"), request("/admin/campuses")]).then(([b, y]) => {
      h && (f(b.matches), I(y.campuses));
    }).catch(b => {
      h && F(b.message);
    }).finally(() => {
      h && E(!1);
    });
    return () => {
      h = !1;
    };
  }, [M]);
  function ye() {
    z(h => {
      return h + 1;
    });
  }
  function Se() {
    K(null);
    setDraft(createEmptyMatch());
    xe("");
    _(!0);
    return Me();
  }
  function Me() {
    window.setTimeout(() => {
      var h;
      (h = document.getElementById("match-form")) == null || h.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 60);
  }
  function De(h) {
    K(h);
    setDraft({
      day: h.day,
      time: h.time,
      sport: h.sport,
      phase: h.phase || "",
      teamA: h.teamA,
      teamB: h.teamB,
      venue: h.venue,
      status: h.status,
      scoreA: h.scoreA === null ? "" : String(h.scoreA),
      scoreB: h.scoreB === null ? "" : String(h.scoreB)
    });
    xe("");
    _(!0);
    return Me();
  }
  function H() {
    _(!1);
    K(null);
    return xe("");
  }
  function G(h, b) {
    setDraft(y => {
      return {
        ...y,
        [h]: b
      };
    });
  }
  async function Ne(h) {
    h.preventDefault();
 xe("");
    const b = {
      day: D.day,
      time: D.time,
      sport: D.sport.trim(),
      phase: D.phase.trim(),
      teamA: D.teamA.trim(),
      teamB: D.teamB.trim(),
      venue: D.venue.trim(),
      status: D.status,
      scoreA: D.scoreA === "" ? null : Number(D.scoreA),
      scoreB: D.scoreB === "" ? null : Number(D.scoreB)
    };
    if (!b.sport || !b.teamA || !b.teamB || !b.venue) {
      xe("Preencha modalidade, equipes e local da partida.");
      return;
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(b.time)) {
      xe("Informe um horário válido.");
      return;
    }
    ue(!0);
    try {
      W ? await request("/admin/matches/" + W.id, {
        method: "PATCH",
        body: b
      }) : await request("/admin/matches", {
        method: "POST",
        body: b
      });
      d(W ? "Partida atualizada." : "Partida cadastrada.");
      H();
      return ye();
    } catch (y) {
      xe(y.details && y.details.length ? y.details.join(" ") : y.message);
    } finally {
      ue(!1);
    }
  }
  async function $e(h) {
    if (window.confirm("Excluir esta partida da programação?")) {
      ve(h);
      try {
        await request("/admin/matches/" + h, {
          method: "DELETE"
        });
        d("Partida excluída.");
        return ye();
      } catch (b) {
        d(b.message, "error");
      } finally {
        ve(null);
      }
    }
  }
  const Qe = D.status === "live" || D.status === "finished";
  return <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold text-jungle">
            {v.length}
            {v.length === 1 ? "partida cadastrada" : "partidas cadastradas"}
          </p>
          <p className="mt-0.5 text-[10.5px] text-stone">
            Os jogos são exibidos por dia na página de programação.
          </p>
        </div>
        {L ? null : <button type="button" onClick={Se} className="btn-red">
            <Plus size={14} />
            Nova partida
          </button>}
      </div>
      {L ? <form id="match-form" onSubmit={Ne} className={cardStrong + " mb-5 scroll-mt-24 overflow-hidden lg:scroll-mt-5"}>
          <div className="h-1.5 bg-red" />
          <div className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-field">
                  Programação
                </p>
                <h2 className="mt-1 text-[18px] font-extrabold text-jungle">
                  {W ? "Editar partida" : "Nova partida"}
                </h2>
              </div>
              <button type="button" onClick={H} aria-label="Fechar formulário" className="flex h-8 w-8 items-center justify-center rounded-[3px] text-stone hover:bg-mint hover:text-jungle">
                <X size={16} />
              </button>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Dia">
                <select aria-label="Dia" value={D.day} onChange={h => {
              return G("day", h.target.value);
            }} className={inputClass}>
                  {DAYS.map((h, __i) => {
                return <option key={__i} value={h}>{DAY_LABELS[h]}</option>;
              })}
                </select>
              </Field>
              <Field label="Horário">
                <input aria-label="Horário" type="time" value={D.time} onChange={h => {
              return G("time", h.target.value);
            }} className={inputClass} required={!0} />
              </Field>
              <Field label="Modalidade">
                <input aria-label="Modalidade" list="admin-modalities" value={D.sport} onChange={h => {
              return G("sport", h.target.value);
            }} placeholder="Futsal, xadrez..." className={inputClass} required={!0} />
              </Field>
              <Field label="Fase">
                <input aria-label="Fase" value={D.phase} onChange={h => {
              return G("phase", h.target.value);
            }} placeholder="Grupo A, semifinal..." className={inputClass} />
              </Field>
              <Field label="Equipe A">
                <input aria-label="Equipe A" list="admin-campuses" value={D.teamA} onChange={h => {
              return G("teamA", h.target.value);
            }} placeholder="Campus ou equipe" className={inputClass} required={!0} />
              </Field>
              <Field label="Equipe B">
                <input aria-label="Equipe B" list="admin-campuses" value={D.teamB} onChange={h => {
              return G("teamB", h.target.value);
            }} placeholder="Campus ou equipe" className={inputClass} required={!0} />
              </Field>
              <Field label="Local" className="sm:col-span-2">
                <input aria-label="Local" value={D.venue} onChange={h => {
              return G("venue", h.target.value);
            }} placeholder="Quadra, ginásio, arena..." className={inputClass} required={!0} />
              </Field>
              <Field label="Status">
                <select aria-label="Status" value={D.status} onChange={h => {
              return G("status", h.target.value);
            }} className={inputClass}>
                  <option value="scheduled">Agendada</option>
                  <option value="live">Em andamento</option>
                  <option value="finished">Encerrada</option>
                  <option value="cancelled">Cancelada</option>
                </select>
              </Field>
              <Field label="Placar A">
                <input aria-label="Placar da equipe A" type="number" min="0" max="999" value={D.scoreA} onChange={h => {
              return G("scoreA", h.target.value);
            }} disabled={!Qe} className={inputClass} />
              </Field>
              <Field label="Placar B">
                <input aria-label="Placar da equipe B" type="number" min="0" max="999" value={D.scoreB} onChange={h => {
              return G("scoreB", h.target.value);
            }} disabled={!Qe} className={inputClass} />
              </Field>
              <div className="flex items-end">
                <p className="text-[9.5px] leading-relaxed text-stone">
                  O placar é publicado apenas para partidas em andamento ou encerradas.
                </p>
              </div>
            </div>
            {ze ? <div role="alert" className="mt-4 flex items-start gap-2 rounded-[4px] border-l-4 border-red bg-[#fff1f1] p-3 text-[11px] text-[#6b1d1d]">
                <CircleAlert size={14} className="mt-0.5 shrink-0 text-red" />
                {ze}
              </div> : null}
            <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-mint pt-4">
              <button type="button" onClick={H} className="rounded-[4px] border border-[#cfe0cc] bg-white px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-jungle transition-colors hover:border-field">
                Cancelar
              </button>
              <button type="submit" disabled={oe} className="btn-red justify-center disabled:cursor-not-allowed disabled:opacity-60">
                {oe ? <LoaderCircle size={14} className="animate-spin" /> : <Save size={14} />}
                {oe ? "Salvando..." : "Salvar partida"}
              </button>
            </div>
          </div>
          <datalist id="admin-modalities">
            {MODALITIES.map((h, __i) => {
          return <option key={__i} value={h.name} />;
        })}
          </datalist>
          <datalist id="admin-campuses">
            {R.map((h, __i) => {
          return <option key={__i} value={h.name} />;
        })}
          </datalist>
        </form> : null}
      {S ? <div className="mb-4 rounded-[5px] border-l-4 border-red bg-white p-4 shadow-soft">
          <p className="text-[11px] font-bold text-red">Não foi possível carregar a programação.</p>
          <p className="mt-1 text-[10.5px] text-stone">{S}</p>
          <button type="button" onClick={ye} className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-field hover:text-jungle">
            <RefreshCw size={12} /> Tentar novamente
          </button>
        </div> : null}
      {T && v.length === 0 ? <div className="flex items-center justify-center rounded-[5px] bg-white py-16 shadow-soft">
          <LoaderCircle size={20} className="animate-spin text-field" />
        </div> : v.length === 0 ? L ? null : <div className="rounded-[5px] border border-dashed border-[#cfe0cc] bg-white p-8 text-center shadow-soft">
            <CalendarDays size={24} className="mx-auto text-field" />
            <p className="mt-3 text-[15px] font-extrabold text-jungle">
              Nenhuma partida cadastrada
            </p>
            <p className="mx-auto mt-1 max-w-md text-[11.5px] leading-relaxed text-stone">
              Cadastre a primeira partida para publicar horários, confrontos e locais na programação
              oficial.
            </p>
            <button type="button" onClick={Se} className="btn-red mt-4">
              <Plus size={14} /> Cadastrar partida
            </button>
          </div> : <div className="space-y-5">
          {DAYS.map((h, __i) => {
        const b = v.filter(y => {
          return y.day === h;
        });
        return <div key={__i}>
                <div className="flex items-baseline justify-between gap-3 border-b border-[#dce8d7] pb-2">
                  <h2 className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-jungle">
                    {DAY_LABELS[h]}
                  </h2>
                  <span className="text-[9.5px] font-semibold text-stone">
                    {b.length} partida(s)
                  </span>
                </div>
                {b.length === 0 ? <p className="mt-3 rounded-[4px] border border-dashed border-[#cfe0cc] bg-white/60 px-4 py-3 text-[10.5px] text-stone">
                    Nenhuma partida cadastrada neste dia.
                  </p> : <div className="mt-3 space-y-2">
                    {b.map((y, __i) => {
              return <article key={__i} className="rounded-[5px] bg-white p-4 shadow-soft sm:flex sm:items-center sm:gap-4">
                          <div className="flex items-center gap-2 sm:w-24 sm:flex-col sm:items-start sm:gap-1.5">
                            <span className="text-[16px] font-extrabold leading-none text-jungle">
                              {y.time}
                            </span>
                            <MatchStatusBadge status={y.status} />
                          </div>
                          <div className="mt-3 min-w-0 flex-1 sm:mt-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[9px] font-extrabold uppercase tracking-[0.1em] text-field">
                                {y.sport}
                              </span>
                              {y.phase ? <span className="rounded-[3px] bg-mint px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase tracking-[0.05em] text-jungle">
                                  {y.phase}
                                </span> : null}
                            </div>
                            <p className="mt-1 text-[13.5px] font-extrabold leading-tight text-jungle">
                              {y.teamA}
                              <span className="px-1 text-stone">×</span>
                              {y.teamB}
                            </p>
                            <p className="mt-1 flex items-center gap-1 text-[10px] text-stone">
                              <MapPin size={11} />
                              {y.venue}
                            </p>
                          </div>
                          {(y.status === "live" || y.status === "finished") && y.scoreA !== null && y.scoreB !== null ? <div className="mt-3 sm:mt-0">
                              <span className="inline-flex rounded-[3px] bg-ink px-2.5 py-1 text-[12px] font-extrabold text-white">
                                {y.scoreA} – {y.scoreB}
                              </span>
                            </div> : null}
                          <div className="mt-3 flex gap-1 sm:mt-0">
                            <button type="button" onClick={() => {
                    return De(y);
                  }} aria-label="Editar partida" className="flex h-8 w-8 items-center justify-center rounded-[3px] text-stone transition-colors hover:bg-mint hover:text-jungle">
                              <Pencil size={14} />
                            </button>
                            <button type="button" onClick={() => {
                    return $e(y.id);
                  }} disabled={_e === y.id} aria-label="Excluir partida" className="flex h-8 w-8 items-center justify-center rounded-[3px] text-stone transition-colors hover:bg-[#fdecec] hover:text-red disabled:opacity-50">
                              {_e === y.id ? <LoaderCircle size={14} className="animate-spin" /> : <Trash2 size={14} />}
                            </button>
                          </div>
                        </article>;
            })}
                  </div>}
              </div>;
      })}
        </div>}
    </section>;
}
import { MODALITIES, cardSoft, cardStrong, inputClass } from "../../data/constants";
import { request } from "../../lib/api";
import { AdminBackLink } from "./AdminBackLink";
import { Field } from "../Field";
import { MatchScoresPanel } from "./MatchScoresPanel";
import { LoaderCircle, Medal, Pencil, Plus, RefreshCw, Save, Trash2, Trophy } from "lucide-react";
import React from "react";
export function ResultsPanel({
  notify: d
}) {
  const [v, f] = React.useState("medals"),
    [R, I] = React.useState([]),
    [T, E] = React.useState([]),
    [S, F] = React.useState({}),
    [M, z] = React.useState({}),
    [L, _] = React.useState(!0),
    [W, K] = React.useState(""),
    [D, X] = React.useState(0),
    [ze, xe] = React.useState(!1),
    [oe, ue] = React.useState({
      modality: MODALITIES[0].name,
      position: "1",
      campusId: "",
      members: ""
    }),
    [_e, ve] = React.useState(!1),
    [ye, Se] = React.useState("");
  const [formOpen, setFormOpen] = React.useState(false);
  const [medalEditing, setMedalEditing] = React.useState(false);
  React.useEffect(() => {
    let h = !0;
    _(!0);
    K("");
    request("/admin/results").then(b => {
      if (!h) {
        return;
      }
      I(b.campuses);
      E(b.podiums);
      const y = {};
      for (const O of b.campuses) y[O.id] = {
        gold: String(O.standing.gold),
        silver: String(O.standing.silver),
        bronze: String(O.standing.bronze)
      };
      F(y);
      z(JSON.parse(JSON.stringify(y)));
      ue(O => {
        return {
          ...O,
          campusId: O.campusId || (b.campuses[0] ? String(b.campuses[0].id) : "")
        };
      });
    }).catch(b => {
      h && K(b.message);
    }).finally(() => {
      h && _(!1);
    });
    return () => {
      h = !1;
    };
  }, [D]);
  const Me = React.useMemo(() => {
      return R.filter(h => {
        const b = S[h.id] || {},
          y = M[h.id] || {};
        return Number(b.gold || 0) !== Number(y.gold || 0) || Number(b.silver || 0) !== Number(y.silver || 0) || Number(b.bronze || 0) !== Number(y.bronze || 0);
      }).map(h => {
        return h.id;
      });
    }, [R, S, M]),
    De = React.useMemo(() => {
      const h = [];
      for (const b of T) {
        let y = h.find(O => {
          return O.modality === b.modality;
        });
        y || (y = {
          modality: b.modality,
          places: []
        }, h.push(y));
        y.places.push(b);
      }
      for (const b of h) b.places.sort((y, O) => {
        return y.position - O.position;
      });
      h.sort((b, y) => {
        return b.modality.localeCompare(y.modality, "pt-BR");
      });
      return h;
    }, [T]);
  function H() {
    X(h => {
      return h + 1;
    });
  }
  function G(h, b, y) {
    const O = y.replace(/[^0-9]/g, "").slice(0, 3);
    F(B => {
      return {
        ...B,
        [h]: {
          ...B[h],
          [b]: O
        }
      };
    });
  }
  async function Ne() {
    if (!(!Me.length || ze)) {
      xe(!0);
      try {
        await Promise.all(Me.map(h => {
          return request("/admin/standings/" + h, {
            method: "PUT",
            body: {
              gold: Number(S[h].gold || 0),
              silver: Number(S[h].silver || 0),
              bronze: Number(S[h].bronze || 0)
            }
          });
        }));
        d("Quadro de medalhas atualizado.");
        setMedalEditing(false);
        return H();
      } catch (h) {
        d(h.message, "error");
      } finally {
        xe(!1);
      }
    }
  }
  async function $e(h) {
    if (h.preventDefault(), Se(""), !oe.modality.trim() || !oe.members.trim() || !oe.campusId) {
      Se("Informe a modalidade, os nomes da equipe e o campus.");
      return;
    }
    ve(!0);
    try {
      await request("/admin/podiums", {
        method: "POST",
        body: {
          modality: oe.modality.trim(),
          position: Number(oe.position),
          campusId: Number(oe.campusId),
          members: oe.members.split("\n").map(b => b.trim()).filter(Boolean)
        }
      });
      d("Pódio atualizado.");
      ue(b => ({
        ...b,
        members: ""
      }));
      setFormOpen(false);
      return H();
    } catch (b) {
      Se(b.details && b.details.length ? b.details.join(" ") : b.message);
    } finally {
      ve(!1);
    }
  }
  function editPodium(h) {
    ue({
      modality: h.modality,
      position: String(h.position),
      campusId: String(h.campusId),
      members: (h.members || []).join("\n")
    });
    Se("");
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function openPodiumForm() {
    ue({
      modality: MODALITIES[0].name,
      position: "1",
      campusId: R[0] ? String(R[0].id) : "",
      members: ""
    });
    Se("");
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function closePodiumForm() {
    setFormOpen(false);
    Se("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function startMedalEdit() {
    F(JSON.parse(JSON.stringify(M)));
    setMedalEditing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function cancelMedalEdit() {
    F(JSON.parse(JSON.stringify(M)));
    setMedalEditing(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function Qe(h) {
    if (window.confirm("Remover este pódio?")) {
      try {
        await request("/admin/podiums/" + h, {
          method: "DELETE"
        });
        d("Pódio removido.");
        return H();
      } catch (b) {
        d(b.message, "error");
      }
    }
  }
  return <section>
      {formOpen || medalEditing ? null : <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-full flex-wrap rounded-[5px] border border-[#d8e5d3] bg-white p-1 sm:inline-flex sm:w-auto">
          {[{
          id: "medals",
          label: "Medalhas"
        }, {
          id: "podiums",
          label: "Pódios"
        }, {
          id: "scores",
          label: "Placares"
        }].map((h, __i) => {
          return <button key={__i} type="button" onClick={() => {
            return f(h.id);
          }} aria-pressed={v === h.id} className={"flex h-10 flex-1 items-center justify-center rounded-[3px] px-2 text-[9.5px] font-extrabold uppercase tracking-[0.05em] transition-colors " + (v === h.id ? "bg-jungle text-white" : "text-stone hover:text-jungle")}>
                {h.label}
              </button>;
        })}
        </div>
      </div>}
      {W && v !== "scores" ? <div className="mt-4 rounded-[5px] border-l-4 border-red bg-white p-4 shadow-soft">
          <p className="text-[11px] font-bold text-red">Não foi possível carregar os resultados.</p>
          <p className="mt-1 text-[10.5px] text-stone">{W}</p>
          <button type="button" onClick={H} className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-field hover:text-jungle">
            <RefreshCw size={12} /> Tentar novamente
          </button>
        </div> : null}
      {v === "scores" ? <MatchScoresPanel notify={d} /> : v === "medals" ? <div className="mt-4">
          {medalEditing ? <AdminBackLink onClick={cancelMedalEdit}>Voltar para o quadro de medalhas</AdminBackLink> : <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold text-jungle">{R.length} campi no quadro</p>
              <p className="mt-0.5 text-[10.5px] text-stone">Os valores abaixo são os publicados no site.</p>
            </div>
            <button type="button" onClick={startMedalEdit} className="btn-red">
              <Pencil size={14} />
              Atualizar medalhas
            </button>
          </div>}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10.5px] text-stone">
              {medalEditing ? "Preencha as medalhas por campus. O site exibe apenas campi com pelo menos uma medalha." : "O quadro público é ordenado por ouro, prata e bronze."}
            </p>
            {medalEditing && Me.length ? <span className="rounded-[3px] bg-gold/20 px-2 py-1 text-[8.5px] font-extrabold uppercase tracking-[0.05em] text-gold-ink">
                {Me.length} campus(es) com alterações não salvas
              </span> : null}
          </div>
          <div className={cardStrong + " overflow-hidden"}>
            <div className="h-1.5 bg-gold" />
            {L && R.length === 0 ? <div className="flex items-center justify-center py-16">
                <LoaderCircle size={20} className="animate-spin text-field" />
              </div> : <div className="overflow-x-auto">
                <table className="w-full text-left" style={{ minWidth: "560px" }}>
                  <thead className="border-b border-mint bg-[#f7fff6]">
                    <tr className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-stone">
                      <th className="px-4 py-3 font-extrabold">Campus</th>
                      <th className="px-3 py-3 font-extrabold">
                        <span className="inline-flex items-center gap-1.5">
                          <Medal size={12} style={{ color: "#cf9a3a" }} aria-hidden="true" />
                          Ouro
                        </span>
                      </th>
                      <th className="px-3 py-3 font-extrabold">
                        <span className="inline-flex items-center gap-1.5">
                          <Medal size={12} style={{ color: "#94a19b" }} aria-hidden="true" />
                          Prata
                        </span>
                      </th>
                      <th className="px-3 py-3 font-extrabold">
                        <span className="inline-flex items-center gap-1.5">
                          <Medal size={12} style={{ color: "#ad7444" }} aria-hidden="true" />
                          Bronze
                        </span>
                      </th>
                      <th className="px-4 py-3 text-right font-extrabold">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-mint">
                    {R.map((h, __i) => {
                const source = medalEditing ? S : M,
                  b = source[h.id] || {
                    gold: "0",
                    silver: "0",
                    bronze: "0"
                  },
                  y = Number(b.gold || 0) + Number(b.silver || 0) + Number(b.bronze || 0);
                return <tr key={__i} className="hover:bg-[#fbfff9]">
                          <td className="px-4 py-2.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[12.5px] font-bold text-jungle">{h.name}</span>
                            </div>
                          </td>
                          <td className="px-3 py-2.5">
                            {medalEditing ? <input aria-label={"Ouro de " + h.name} type="number" min="0" max="999" value={b.gold} onChange={O => {
                      return G(h.id, "gold", O.target.value);
                    }} className="h-8 w-16 rounded-[3px] border border-[#cfe0cc] bg-white px-2 text-center text-[12px] font-bold text-jungle outline-none focus:border-field focus:ring-2 focus:ring-field/15" /> : <span className="block text-center text-[12px] font-bold text-jungle">{b.gold}</span>}
                          </td>
                          <td className="px-3 py-2.5">
                            {medalEditing ? <input aria-label={"Prata de " + h.name} type="number" min="0" max="999" value={b.silver} onChange={O => {
                      return G(h.id, "silver", O.target.value);
                    }} className="h-8 w-16 rounded-[3px] border border-[#cfe0cc] bg-white px-2 text-center text-[12px] font-bold text-jungle outline-none focus:border-field focus:ring-2 focus:ring-field/15" /> : <span className="block text-center text-[12px] font-bold text-jungle">{b.silver}</span>}
                          </td>
                          <td className="px-3 py-2.5">
                            {medalEditing ? <input aria-label={"Bronze de " + h.name} type="number" min="0" max="999" value={b.bronze} onChange={O => {
                      return G(h.id, "bronze", O.target.value);
                    }} className="h-8 w-16 rounded-[3px] border border-[#cfe0cc] bg-white px-2 text-center text-[12px] font-bold text-jungle outline-none focus:border-field focus:ring-2 focus:ring-field/15" /> : <span className="block text-center text-[12px] font-bold text-jungle">{b.bronze}</span>}
                          </td>
                          <td className="px-4 py-2.5 text-right text-[13px] font-extrabold text-jungle">
                            {y}
                          </td>
                        </tr>;
              })}
                  </tbody>
                </table>
              </div>}
            <div className="border-t border-mint bg-[#f7fff6] px-4 py-3 text-[10px] text-stone">
              O quadro público é ordenado por ouro, prata e bronze. Medalhas zeradas não aparecem no
              site.
            </div>
            {medalEditing ? <div className="flex flex-wrap justify-end gap-2 border-t border-mint bg-white px-4 py-3">
              <button type="button" onClick={cancelMedalEdit} className="rounded-[4px] border border-[#cfe0cc] bg-white px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-jungle transition-colors hover:border-field">
                Cancelar
              </button>
              <button type="button" onClick={Ne} disabled={!Me.length || ze} className="btn-red justify-center disabled:cursor-not-allowed disabled:opacity-50">
                {ze ? <LoaderCircle size={14} className="animate-spin" /> : <Save size={14} />}
                {ze ? "Salvando..." : "Salvar alterações"}
              </button>
            </div> : null}
          </div>
        </div> : formOpen ? <div className="mt-4">
          <AdminBackLink onClick={closePodiumForm}>Voltar para os pódios</AdminBackLink>
          <form id="podium-form" onSubmit={$e} className={cardSoft + " p-5"}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-field">
                  Pódio
                </p>
                <h2 className="mt-1 text-[16px] font-extrabold text-jungle">
                  Registrar resultado por modalidade
                </h2>
              </div>
              <Medal size={20} className="text-gold-bright" />
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Modalidade">
                <input aria-label="Modalidade do pódio" list="podium-modalities" value={oe.modality} onChange={h => {
              return ue(b => {
                return {
                  ...b,
                  modality: h.target.value
                };
              });
            }} placeholder="Futsal, xadrez..." className={inputClass} required={!0} />
              </Field>
              <Field label="Posição">
                <select aria-label="Posição do pódio" value={oe.position} onChange={h => {
              return ue(b => {
                return {
                  ...b,
                  position: h.target.value
                };
              });
            }} className={inputClass}>
                  <option value="1">1º lugar</option>
                  <option value="2">2º lugar</option>
                  <option value="3">3º lugar</option>
                </select>
              </Field>
              <Field label="Campus">
                <select aria-label="Campus do pódio" value={oe.campusId} onChange={h => {
              return ue(b => {
                return {
                  ...b,
                  campusId: h.target.value
                };
              });
            }} className={inputClass}>
                  <option value="">Selecione</option>
                  {R.map((h, __i) => {
                return <option key={__i} value={h.id}>{h.name}</option>;
              })}
                </select>
              </Field>
              <Field label="Equipe" className="sm:col-span-2">
                <textarea aria-label="Nomes da equipe do pódio" value={oe.members} onChange={h => {
              return ue(b => {
                return {
                  ...b,
                  members: h.target.value
                };
              });
            }} placeholder="Um nome por linha" rows={4} maxLength={2000} className="w-full rounded-[4px] border border-[#cfe0cc] bg-[#fbfff9] px-3 py-2 text-[12px] font-medium text-ink outline-none transition-colors placeholder:text-stone/60 focus:border-field focus:ring-2 focus:ring-field/15" required={!0} />
              </Field>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={closePodiumForm} className="rounded-[4px] border border-[#cfe0cc] bg-white px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-jungle transition-colors hover:border-field">
                Cancelar
              </button>
              <button type="submit" disabled={_e || !R.length} className="btn-red flex-1 justify-center disabled:cursor-not-allowed disabled:opacity-60">
                {_e ? <LoaderCircle size={14} className="animate-spin" /> : <Plus size={14} />}
                {_e ? "Salvando..." : "Salvar pódio"}
              </button>
            </div>
            {ye ? <div role="alert" className="mt-3 rounded-[4px] border-l-4 border-red bg-[#fff1f1] p-3 text-[11px] text-[#6b1d1d]">
                {ye}
              </div> : null}
            <p className="mt-3 text-[9.5px] leading-relaxed text-stone">
              Se a posição já estiver ocupada, o campus e a equipe são substituídos. Cada modalidade
              aceita até três posições.
            </p>
            <datalist id="podium-modalities">
              {MODALITIES.map((h, __i) => {
            return <option key={__i} value={h.name} />;
          })}
            </datalist>
          </form>
        </div> : <div className="mt-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold text-jungle">
                {T.length} {T.length === 1 ? "pódio registrado" : "pódios registrados"}
              </p>
              <p className="mt-0.5 text-[10.5px] text-stone">
                Cada modalidade tem até três colocações.
              </p>
            </div>
            <button type="button" onClick={openPodiumForm} className="btn-red">
              <Plus size={14} />
              Registrar pódio
            </button>
          </div>
          {L && T.length === 0 ? <div className="mt-4 flex items-center justify-center rounded-[5px] bg-white py-12 shadow-soft">
              <LoaderCircle size={20} className="animate-spin text-field" />
            </div> : De.length === 0 ? <div className="mt-4 rounded-[5px] border border-dashed border-[#cfe0cc] bg-white p-8 text-center shadow-soft">
              <Trophy size={22} className="mx-auto text-field" />
              <p className="mt-3 text-[14px] font-extrabold text-jungle">Nenhum pódio registrado</p>
              <p className="mx-auto mt-1 max-w-md text-[11px] leading-relaxed text-stone">
                Clique em “Registrar pódio” para publicar o primeiro, segundo e terceiro lugar de
                cada modalidade.
              </p>
            </div> : <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {De.map((h, __i) => {
          return <div key={__i} className="overflow-hidden rounded-[5px] bg-white shadow-soft">
                    <div className="flex items-center justify-between gap-3 border-b border-mint bg-[#f7fff6] px-4 py-3">
                      <h3 className="text-[12px] font-extrabold text-jungle">{h.modality}</h3>
                      <span className="text-[8.5px] font-extrabold uppercase tracking-[0.06em] text-stone">
                        {h.places.length}/3 posições
                      </span>
                    </div>
                    <ul className="divide-y divide-mint">
                      {h.places.map((b, __i) => {
                return <li key={__i} className="flex items-center gap-3 px-4 py-2.5">
                            <span className={"flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold " + (b.position === 1 ? "bg-gold/25 text-gold-ink" : b.position === 2 ? "bg-[#eef1ec] text-stone" : "bg-[#f4e4d4] text-[#693624]")}>
                              {b.position}º
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[11.5px] font-bold text-jungle">
                                {b.campus}
                              </span>
                              <span className={"block truncate text-[9.5px] " + (b.members && b.members.length ? "text-stone" : "text-stone/60")}>
                                {b.members && b.members.length ? b.members.length + (b.members.length === 1 ? " nome na equipe" : " nomes na equipe") : "Equipe não informada"}
                              </span>
                            </span>
                            <button type="button" onClick={() => {
                    return editPodium(b);
                  }} aria-label={"Editar pódio de " + b.campus} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] text-stone transition-colors hover:bg-[#fbfff9] hover:text-jungle">
                              <Pencil size={12} />
                            </button>
                            <button type="button" onClick={() => {
                    return Qe(b.id);
                  }} aria-label={"Remover pódio de " + b.campus} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] text-stone transition-colors hover:bg-[#fdecec] hover:text-red">
                              <Trash2 size={13} />
                            </button>
                          </li>;
              })}
                    </ul>
                  </div>;
        })}
            </div>}
        </div>}
    </section>;
}
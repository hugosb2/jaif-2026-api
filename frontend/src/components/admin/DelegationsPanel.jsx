import { cardSoft, cardStrong, inputClass } from "../../data/constants";
import { request } from "../../lib/api";
import { AdminBackLink } from "./AdminBackLink";
import { CampusStatusBadge } from "../CampusStatusBadge";
import { Field } from "../Field";
import { LoaderCircle, Pencil, Plus, RefreshCw, Save, Trash2, Users, X } from "lucide-react";
import React from "react";
export function DelegationsPanel({
  notify: d
}) {
  const [v, f] = React.useState([]),
    [R, I] = React.useState(!0),
    [T, E] = React.useState(""),
    [S, F] = React.useState(0),
    [M, z] = React.useState({
      name: "",
      status: "pending"
    }),
    [L, _] = React.useState(null),
    [W, K] = React.useState(""),
    [D, setSaving] = React.useState(!1),
    [ze, xe] = React.useState(null);
  const [formOpen, setFormOpen] = React.useState(false);
  React.useEffect(() => {
    let H = !0;
    I(!0);
    E("");
    request("/admin/campuses").then(G => {
      H && f(G.campuses);
    }).catch(G => {
      H && E(G.message);
    }).finally(() => {
      H && I(!1);
    });
    return () => {
      H = !1;
    };
  }, [S]);
  function oe() {
    F(H => {
      return H + 1;
    });
  }
  function ue() {
    _(null);
    z({
      name: "",
      status: "pending"
    });
    setFormOpen(false);
    return K("");
  }
  function _e(H) {
    _(H);
    z({
      name: H.name,
      status: H.status
    });
    K("");
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function novo() {
    _(null);
    z({ name: "", status: "pending" });
    K("");
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function ve(H) {
    H.preventDefault();
 K("");
    const G = M.name.trim();
    if (G.length < 2) {
      K("Informe o nome do campus.");
      return;
    }
    setSaving(!0);
    try {
      L ? await request("/admin/campuses/" + L.id, {
        method: "PATCH",
        body: {
          name: G,
          status: M.status
        }
      }) : await request("/admin/campuses", {
        method: "POST",
        body: {
          name: G,
          status: M.status
        }
      });
      d(L ? "Delegação atualizada." : "Delegação cadastrada.");
      ue();
      return oe();
    } catch (Ne) {
      K(Ne.details && Ne.details.length ? Ne.details.join(" ") : Ne.message);
    } finally {
      setSaving(!1);
    }
  }
  async function ye(H) {
    if (window.confirm("Excluir " + H.name + "? Medalhas e pódios vinculados também serão removidos.")) {
      xe(H.id);
      try {
        await request("/admin/campuses/" + H.id, {
          method: "DELETE"
        });
        d("Delegação excluída.");
        L && L.id === H.id && ue();
        return oe();
      } catch (G) {
        d(G.message, "error");
      } finally {
        xe(null);
      }
    }
  }
  const Se = v.filter(H => {
      return H.status === "confirmed";
    }).length,
    Me = v.filter(H => {
      return H.status === "pending";
    }).length,
    De = v.filter(H => {
      return H.status === "inactive";
    }).length;
  return <section>
      {formOpen ? null : <div className="grid gap-3 sm:grid-cols-3">
        {[{
        label: "Campi cadastrados",
        value: v.length,
        tone: "bg-mint text-jungle"
      }, {
        label: "Participação confirmada",
        value: Se,
        tone: "bg-[#e8f6e5] text-field"
      }, {
        label: "A confirmar / não participa",
        value: Me + De,
        tone: "bg-gold/20 text-gold-ink"
      }].map((H, __i) => {
        return <div key={__i} className="rounded-[5px] bg-white p-4 shadow-soft">
              <span className={"inline-flex rounded-[3px] px-2 py-1 text-[8px] font-extrabold uppercase tracking-[0.08em] " + H.tone}>
                {H.label}
              </span>
              <p className="mt-2 text-[23px] font-extrabold leading-none text-jungle">{H.value}</p>
            </div>;
      })}
      </div>}
      {formOpen ? <><AdminBackLink onClick={ue}>Voltar para as delegações</AdminBackLink>
      <form id="delegation-form" onSubmit={ve} className={cardSoft + " mt-5 scroll-mt-24 p-5 lg:scroll-mt-5"}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-field">
              Delegações
            </p>
            <h2 className="mt-1 text-[16px] font-extrabold text-jungle">
              {L ? "Editar " + L.name : "Nova delegação"}
            </h2>
          </div>
          {L ? <button type="button" onClick={ue} className="inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-stone hover:text-jungle">
              <X size={12} /> Cancelar edição
            </button> : null}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_200px_auto]">
          <Field label="Campus">
            <input aria-label="Nome do campus" value={M.name} onChange={H => {
            return z(G => {
              return {
                ...G,
                name: H.target.value
              };
            });
          }} placeholder="Nome do campus" className={inputClass} required={!0} />
          </Field>
          <Field label="Participação">
            <select aria-label="Situação da participação" value={M.status} onChange={H => {
            return z(G => {
              return {
                ...G,
                status: H.target.value
              };
            });
          }} className={inputClass}>
              <option value="pending">A confirmar</option>
              <option value="confirmed">Confirmada</option>
              <option value="inactive">Não participa</option>
            </select>
          </Field>
          <div className="flex items-end">
            <button type="submit" disabled={D} className="btn-red w-full justify-center disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
              {D ? <LoaderCircle size={14} className="animate-spin" /> : L ? <Save size={14} /> : <Plus size={14} />}
              {D ? "Salvando..." : L ? "Salvar" : "Cadastrar"}
            </button>
          </div>
        </div>
        {W ? <div role="alert" className="mt-3 rounded-[4px] border-l-4 border-red bg-[#fff1f1] p-3 text-[11px] text-[#6b1d1d]">
            {W}
          </div> : null}
        <p className="mt-3 text-[9.5px] leading-relaxed text-stone">
          Campi marcados como “Não participa” não aparecem na página pública de delegações. Medalhas
          e pódios vinculados são removidos ao excluir um campus.
        </p>
      </form>
      </> : null}
      {formOpen ? null : <>
      <div className="mb-4 mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[10.5px] text-stone">{v.length} campi cadastrados</p>
        <button type="button" onClick={novo} className="btn-red">
          <Plus size={14} />
          Nova delegação
        </button>
      </div>
      {T ? <div className="mt-4 rounded-[5px] border-l-4 border-red bg-white p-4 shadow-soft">
          <p className="text-[11px] font-bold text-red">Não foi possível carregar as delegações.</p>
          <p className="mt-1 text-[10.5px] text-stone">{T}</p>
          <button type="button" onClick={oe} className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-field hover:text-jungle">
            <RefreshCw size={12} /> Tentar novamente
          </button>
        </div> : null}
      <div className={cardStrong + " mt-5 overflow-hidden"}>
        <div className="flex items-center justify-between gap-3 border-b border-mint px-4 py-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-jungle">
            Campi e situação
          </p>
          <span className="text-[9px] text-stone">{v.length} registros</span>
        </div>
        {R && v.length === 0 ? <div className="flex items-center justify-center py-14">
            <LoaderCircle size={20} className="animate-spin text-field" />
          </div> : v.length === 0 ? <div className="p-8 text-center">
            <Users size={22} className="mx-auto text-field" />
            <p className="mt-2 text-[13px] font-extrabold text-jungle">Nenhum campus cadastrado</p>
            <p className="mt-1 text-[10.5px] text-stone">
              Clique em “Nova delegação” para adicionar a primeira.
            </p>
          </div> : <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left">
              <thead className="border-b border-mint bg-[#f7fff6]">
                <tr className="text-[8.5px] font-extrabold uppercase tracking-[0.08em] text-stone">
                  <th className="px-4 py-3">Campus</th>
                  <th className="px-4 py-3">Participação</th>
                  <th className="px-4 py-3">Medalhas</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mint">
                {v.map((H, __i) => {
              const G = (H.standing.gold || 0) + (H.standing.silver || 0) + (H.standing.bronze || 0);
              return <tr key={__i} className="hover:bg-[#fbfff9]">
                      <td className="px-4 py-2.5 text-[11.5px] font-bold text-jungle">{H.name}</td>
                      <td className="px-4 py-2.5">
                        <CampusStatusBadge status={H.status} />
                      </td>
                      <td className="px-4 py-2.5 text-[11px] font-semibold text-stone">{G}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex justify-end gap-1">
                          <button type="button" onClick={() => {
                      return _e(H);
                    }} aria-label={"Editar " + H.name} className="flex h-8 w-8 items-center justify-center rounded-[3px] text-stone transition-colors hover:bg-mint hover:text-jungle">
                            <Pencil size={13} />
                          </button>
                          <button type="button" onClick={() => {
                      return ye(H);
                    }} disabled={ze === H.id} aria-label={"Excluir " + H.name} className="flex h-8 w-8 items-center justify-center rounded-[3px] text-stone transition-colors hover:bg-[#fdecec] hover:text-red disabled:opacity-50">
                            {ze === H.id ? <LoaderCircle size={13} className="animate-spin" /> : <Trash2 size={13} />}
                          </button>
                        </div>
                      </td>
                    </tr>;
            })}
              </tbody>
            </table>
          </div>}
      </div>
      </>}
    </section>;
}
import { MODALITIES, cardSoft, cardStrong, inputClass } from "../../data/constants";
import { request } from "../../lib/api";
import { AdminBackLink } from "./AdminBackLink";
import { Field } from "../Field";
import { MatchScoresPanel } from "./MatchScoresPanel";
import { LoaderCircle, Medal, Pencil, RefreshCw, Trash2, Trophy } from "lucide-react";
import React from "react";

const MEDALS = [
  { key: "gold", label: "Ouro", color: "#cf9a3a" },
  { key: "silver", label: "Prata", color: "#94a19b" },
  { key: "bronze", label: "Bronze", color: "#ad7444" },
];

function placeClass(position) {
  if (position === 1) return "bg-gold/25 text-gold-ink";
  if (position === 2) return "bg-[#eef1ec] text-stone";
  return "bg-[#f4e4d4] text-[#693624]";
}

export function ResultsPanel({ notify }) {
  const [tab, setTab] = React.useState("medals");
  const [campuses, setCampuses] = React.useState([]);
  const [podiums, setPodiums] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reload, setReload] = React.useState(0);
  const [formOpen, setFormOpen] = React.useState(false);
  const [form, setForm] = React.useState({ title: "", campusId: "", members: "" });
  const [formError, setFormError] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    request("/admin/results")
      .then((data) => {
        if (!active) return;
        setCampuses(data.campuses || []);
        setPodiums(data.podiums || []);
        setForm((current) => ({
          ...current,
          campusId: current.campusId || (data.campuses && data.campuses[0] ? String(data.campuses[0].id) : ""),
          title: current.title || (data.podiums && data.podiums[0] ? data.podiums[0].label : ""),
        }));
      })
      .catch((failure) => {
        if (active) setError(failure.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reload]);

  const medalTable = React.useMemo(() => {
    const rows = campuses.map((campus) => ({
      id: campus.id,
      name: campus.name,
      gold: campus.standing ? campus.standing.gold : 0,
      silver: campus.standing ? campus.standing.silver : 0,
      bronze: campus.standing ? campus.standing.bronze : 0,
    }));
    rows.sort((a, b) => b.gold - a.gold || b.silver - a.silver || b.bronze - a.bronze || a.name.localeCompare(b.name, "pt-BR"));
    return rows.filter((row) => row.gold + row.silver + row.bronze > 0);
  }, [campuses]);

  const places = React.useMemo(() => {
    const list = [];
    for (const group of podiums) {
      for (const place of group.places) {
        list.push({
          group: group.label,
          source: group.source,
          position: place.position,
          campusId: place.campusId,
          campus: place.campus,
          members: place.members || [],
          key: group.label + "#" + place.position + "#" + place.campus,
        });
      }
    }
    return list;
  }, [podiums]);

  function openForm(title, campusId, members) {
    setForm({ title: title || "", campusId: String(campusId || (campuses[0] ? campuses[0].id : "")), members: members || "" });
    setFormError("");
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeForm() {
    setFormOpen(false);
    setFormError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function bump() {
    setReload((value) => value + 1);
  }

  async function save(event) {
    event.preventDefault();
    setFormError("");
    const names = form.members.split("\n").map((name) => name.trim()).filter(Boolean);
    if (!form.title.trim() || !form.campusId || names.length === 0) {
      setFormError("Informe a modalidade, o campus e pelo menos um nome na equipe.");
      return;
    }
    setSaving(true);
    try {
      await request("/admin/podiums", {
        method: "POST",
        body: { modality: form.title.trim(), campusId: Number(form.campusId), members: names },
      });
      notify("Equipe do pódio publicada.");
      closeForm();
      bump();
    } catch (failure) {
      setFormError(failure.details && failure.details.length ? failure.details.join(" ") : failure.message);
    } finally {
      setSaving(false);
    }
  }

  async function destroy(podium) {
    if (!window.confirm("Remover a equipe de " + podium.campus + " em " + podium.group + "?")) return;
    try {
      await request("/admin/podiums/" + podium.id, { method: "DELETE" });
      notify("Equipe removida.");
      bump();
    } catch (failure) {
      notify(failure.message, "error");
    }
  }

  return (
    <section>
      {formOpen ? null : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex w-full flex-wrap rounded-[5px] border border-[#d8e5d3] bg-white p-1 sm:inline-flex sm:w-auto">
            {[{ id: "medals", label: "Medalhas" }, { id: "podiums", label: "Pódios" }, { id: "scores", label: "Placares" }].map((item) => (
              <button key={item.id} type="button" onClick={() => setTab(item.id)} aria-pressed={tab === item.id} className={"flex h-10 flex-1 items-center justify-center rounded-[3px] px-2 text-[9.5px] font-extrabold uppercase tracking-[0.05em] transition-colors " + (tab === item.id ? "bg-jungle text-white" : "text-stone hover:text-jungle")}>
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
      {error && tab !== "scores" ? (
        <div className="mt-4 rounded-[5px] border-l-4 border-red bg-white p-4 shadow-soft">
          <p className="text-[11px] font-bold text-red">Não foi possível carregar os resultados.</p>
          <p className="mt-1 text-[10.5px] text-stone">{error}</p>
          <button type="button" onClick={bump} className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-field hover:text-jungle">
            <RefreshCw size={12} /> Tentar novamente
          </button>
        </div>
      ) : null}
      {tab === "scores" ? (
        <MatchScoresPanel notify={notify} />
      ) : tab === "medals" ? (
        <div className="mt-4">
          <div className="mb-4">
            <p className="text-[11px] font-extrabold text-jungle">{medalTable.length} campi com medalha</p>
            <p className="mt-0.5 text-[10.5px] text-stone">
              O quadro é calculado automaticamente: ouro, prata e bronze saem do pódio de cada prova. Para mudar as medalhas, corrija o placar da partida.
            </p>
          </div>
          <div className={cardStrong + " overflow-hidden"}>
            <div className="h-1.5 bg-gold" />
            {loading && campuses.length === 0 ? (
              <div className="flex items-center justify-center py-16"><LoaderCircle size={20} className="animate-spin text-field" /></div>
            ) : medalTable.length === 0 ? (
              <p className="px-4 py-10 text-center text-[11px] text-stone">Nenhuma medalha distribuída até agora.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left" style={{ minWidth: "560px" }}>
                  <thead className="border-b border-mint bg-[#f7fff6]">
                    <tr className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-stone">
                      <th className="px-4 py-3 font-extrabold">Campus</th>
                      {MEDALS.map((medal) => (
                        <th key={medal.key} className="px-3 py-3 font-extrabold">
                          <span className="inline-flex items-center gap-1.5">
                            <Medal size={12} style={{ color: medal.color }} aria-hidden="true" />
                            {medal.label}
                          </span>
                        </th>
                      ))}
                      <th className="px-4 py-3 text-right font-extrabold">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-mint">
                    {medalTable.map((row) => (
                      <tr key={row.id} className="hover:bg-[#fbfff9]">
                        <td className="px-4 py-2.5"><span className="text-[12.5px] font-bold text-jungle">{row.name}</span></td>
                        {MEDALS.map((medal) => (
                          <td key={medal.key} className="px-3 py-2.5"><span className="block text-center text-[12px] font-bold text-jungle">{row[medal.key]}</span></td>
                        ))}
                        <td className="px-4 py-2.5 text-right text-[13px] font-extrabold text-jungle">{row.gold + row.silver + row.bronze}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="border-t border-mint bg-[#f7fff6] px-4 py-3 text-[10px] text-stone">
              Ordenado por ouro, prata e bronze (critério do placar).
            </div>
          </div>
        </div>
      ) : formOpen ? (
        <div className="mt-4">
          <AdminBackLink onClick={closeForm}>Voltar para os pódios</AdminBackLink>
          <form onSubmit={save} className={cardSoft + " p-5"}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-field">Pódio</p>
                <h2 className="mt-1 text-[16px] font-extrabold text-jungle">Informar a equipe do pódio</h2>
              </div>
              <Trophy size={20} className="text-gold-bright" />
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Modalidade (do placar)">
                <input aria-label="Modalidade do pódio" value={form.title} onChange={(event) => setForm((c) => ({ ...c, title: event.target.value }))} className={inputClass} required />
              </Field>
              <Field label="Campus">
                <select aria-label="Campus do pódio" value={form.campusId} onChange={(event) => setForm((c) => ({ ...c, campusId: event.target.value }))} className={inputClass}>
                  <option value="">Selecione</option>
                  {campuses.map((campus) => <option key={campus.id} value={campus.id}>{campus.name}</option>)}
                </select>
              </Field>
              <Field label="Equipe" className="sm:col-span-2">
                <textarea aria-label="Nomes da equipe do pódio" value={form.members} onChange={(event) => setForm((c) => ({ ...c, members: event.target.value }))} placeholder="Um nome por linha" rows={4} maxLength={2000} className="w-full rounded-[4px] border border-[#cfe0cc] bg-[#fbfff9] px-3 py-2 text-[12px] font-medium text-ink outline-none transition-colors placeholder:text-stone/60 focus:border-field focus:ring-2 focus:ring-field/15" required />
              </Field>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={closeForm} className="rounded-[4px] border border-[#cfe0cc] bg-white px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-jungle transition-colors hover:border-field">Cancelar</button>
              <button type="submit" disabled={saving} className="btn-red flex-1 justify-center disabled:cursor-not-allowed disabled:opacity-60">
                {saving ? <LoaderCircle size={14} className="animate-spin" /> : <Pencil size={14} />}
                {saving ? "Salvando..." : "Salvar equipe"}
              </button>
            </div>
            {formError ? <div role="alert" className="mt-3 rounded-[4px] border-l-4 border-red bg-[#fff1f1] p-3 text-[11px] text-[#6b1d1d]">{formError}</div> : null}
            <p className="mt-3 text-[9.5px] leading-relaxed text-stone">
              A posição vem do placar das partidas. Só é possível salvar a equipe de um campus que
              ficou em 1º, 2º ou 3º lugar na modalidade.
            </p>
            <datalist id="podium-modalities">
              {podiums.map((group) => <option key={group.label} value={group.label} />)}
              {MODALITIES.map((item) => <option key={item.name} value={item.name} />)}
            </datalist>
          </form>
        </div>
      ) : (
        <div className="mt-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold text-jungle">{podiums.length} {podiums.length === 1 ? "pódio calculado" : "pódios calculados"}</p>
              <p className="mt-0.5 text-[10.5px] text-stone">Gerado pelo placar das partidas · até 3 colocações por modalidade.</p>
            </div>
          </div>
          {loading && podiums.length === 0 ? (
            <div className="mt-4 flex items-center justify-center rounded-[5px] bg-white py-12 shadow-soft"><LoaderCircle size={20} className="animate-spin text-field" /></div>
          ) : podiums.length === 0 ? (
            <div className="mt-4 rounded-[5px] border border-dashed border-[#cfe0cc] bg-white p-8 text-center shadow-soft">
              <Trophy size={22} className="mx-auto text-field" />
              <p className="mt-3 text-[14px] font-extrabold text-jungle">Nenhum pódio calculado ainda</p>
              <p className="mx-auto mt-1 max-w-md text-[11px] leading-relaxed text-stone">Informe os placares no painel de Placares para o pódio aparecer aqui.</p>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {podiums.map((group) => (
                <div key={group.label} className="overflow-hidden rounded-[5px] bg-white shadow-soft">
                  <div className="flex items-center justify-between gap-3 border-b border-mint bg-[#f7fff6] px-4 py-3">
                    <h3 className="text-[12px] font-extrabold text-jungle">{group.label}</h3>
                    <span className="text-[8.5px] font-extrabold uppercase tracking-[0.06em] text-stone">
                      {group.source === "placar" ? "Placar" : "Informado"} · {group.places.length}/3
                    </span>
                  </div>
                  <ul className="divide-y divide-mint">
                    {group.places.map((place) => (
                      <li key={group.label + place.position} className="flex items-center gap-3 px-4 py-2.5">
                        <span className={"flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold " + placeClass(place.position)}>{place.position}º</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[11.5px] font-bold text-jungle">{place.campus}</span>
                          <span className={"block truncate text-[9.5px] " + (place.members.length ? "text-stone" : "text-stone/60")}>
                            {place.members.length ? place.members.length + (place.members.length === 1 ? " nome na equipe" : " nomes na equipe") : "Equipe não informada"}
                          </span>
                        </span>
                        <button type="button" onClick={() => openForm(group.label, place.campusId, place.members.join("\n"))} aria-label={"Informar equipe de " + place.campus} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] text-stone transition-colors hover:bg-[#fbfff9] hover:text-jungle">
                          <Pencil size={12} />
                        </button>
                        {place.members.length ? (
                          <button type="button" onClick={() => destroy(place)} aria-label={"Remover equipe de " + place.campus} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] text-stone transition-colors hover:bg-[#fdecec] hover:text-red">
                            <Trash2 size={13} />
                          </button>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
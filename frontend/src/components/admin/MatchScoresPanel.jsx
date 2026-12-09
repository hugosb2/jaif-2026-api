import { DAYS, DAY_LABELS, cardStrong } from "../../data/constants";
import { request } from "../../lib/api";
import { roundOf } from "../../lib/rounds";
import { CircleAlert, LoaderCircle, MapPin, RefreshCw, Save, Search } from "lucide-react";
import React from "react";

const ALL = "all";
const PAGE_SIZE = 6;
const collator = new Intl.Collator("pt-BR");
const STATUS_OPTIONS = [
  { value: "scheduled", label: "Agendada" },
  { value: "live", label: "Em andamento" },
  { value: "finished", label: "Encerrada" },
  { value: "cancelled", label: "Cancelada" },
];

function draftFrom(match) {
  return {
    scoreA: match.scoreA === null || match.scoreA === undefined ? "" : String(match.scoreA),
    scoreB: match.scoreB === null || match.scoreB === undefined ? "" : String(match.scoreB),
    status: match.status,
  };
}

export function MatchScoresPanel({ notify = () => {} }) {
  const [matches, setMatches] = React.useState([]);
  const [drafts, setDrafts] = React.useState({});
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState("");
  const [error, setError] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);
  const [savingId, setSavingId] = React.useState(null);
  const [day, setDay] = React.useState(ALL);
  const [sport, setSport] = React.useState(ALL);
  const [round, setRound] = React.useState(ALL);
  const [query, setQuery] = React.useState("");
  const [limit, setLimit] = React.useState(PAGE_SIZE);

  React.useEffect(() => {
    let alive = true;
    setLoading(true);
    setLoadError("");
    request("/admin/matches")
      .then((payload) => {
        if (!alive) return;
        setMatches(payload.matches);
        setDrafts(
          Object.fromEntries(payload.matches.map((match) => [match.id, draftFrom(match)]))
        );
      })
      .catch((reason) => {
        if (alive) setLoadError(reason.message);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [reloadKey]);

  React.useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [day, sport, round, query]);

  const sports = React.useMemo(
    () => [...new Set(matches.map((match) => match.sport))].sort((a, b) => collator.compare(a, b)),
    [matches]
  );

  const roundCounts = React.useMemo(() => {
    const counts = new Map();
    for (const match of matches) {
      const key = roundOf(match.phase);
      if (!key) continue;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return counts;
  }, [matches]);

  const rounds = React.useMemo(
    () => [...roundCounts.keys()].sort((a, b) => collator.compare(a, b)),
    [roundCounts]
  );

  React.useEffect(() => {
    if (round !== ALL && !roundCounts.has(round)) setRound(ALL);
  }, [round, rounds.join("|")]);

  const visible = React.useMemo(() => {
    const term = query.trim().toLowerCase();
    return matches.filter((match) => {
      if (day !== ALL && match.day !== day) return false;
      if (sport !== ALL && match.sport !== sport) return false;
      if (round !== ALL && roundOf(match.phase) !== round) return false;
      if (!term) return true;
      return [match.sport, match.teamA, match.teamB, match.phase, match.venue].some((value) =>
        String(value || "").toLowerCase().includes(term)
      );
    });
  }, [matches, day, sport, round, query]);

  const shown = visible.slice(0, limit);
  const scored = visible.filter(
    (match) => match.scoreA !== null && match.scoreB !== null
  ).length;

  function update(matchId, field, value) {
    setDrafts((current) => ({
      ...current,
      [matchId]: {
        ...(current[matchId] || {}),
        [field]: value,
      },
    }));
  }

  function isDirty(match) {
    const draft = drafts[match.id];
    if (!draft) return false;
    const original = draftFrom(match);
    return (
      draft.scoreA !== original.scoreA ||
      draft.scoreB !== original.scoreB ||
      draft.status !== original.status
    );
  }

  async function save(match) {
    const draft = drafts[match.id];
    if (!draft || savingId !== null) return;
    const rawA = String(draft.scoreA).trim();
    const rawB = String(draft.scoreB).trim();
    const scoreA = rawA === "" ? null : Number(rawA);
    const scoreB = rawB === "" ? null : Number(rawB);
    const invalid = (value) =>
      value !== null && (!Number.isInteger(value) || value < 0 || value > 999);

    setError("");
    if ((scoreA === null) !== (scoreB === null)) {
      setError("Preencha os dois placares ou deixe os dois em branco.");
      return;
    }
    if (invalid(scoreA) || invalid(scoreB)) {
      setError("Os placares devem ser números inteiros entre 0 e 999.");
      return;
    }

    let status = draft.status;
    if (scoreA !== null && scoreB !== null && status === "scheduled") {
      status = "finished";
    }

    setSavingId(match.id);
    try {
      const payload = await request("/admin/matches/" + match.id, {
        method: "PATCH",
        body: { scoreA, scoreB, status },
      });
      const updated = payload.match;
      setMatches((current) => current.map((item) => (item.id === match.id ? updated : item)));
      setDrafts((current) => ({ ...current, [match.id]: draftFrom(updated) }));
      notify(scoreA === null ? "Placar removido." : "Placar atualizado.");
    } catch (reason) {
      const message = reason.details && reason.details.length
        ? reason.details.join(" ")
        : reason.message;
      setError(message);
      notify(message, "error");
    } finally {
      setSavingId(null);
    }
  }

  if (loadError) {
    return (
      <div className="mt-4 rounded-[5px] border-l-4 border-red bg-white p-4 shadow-soft">
        <p className="text-[11px] font-bold text-red">Não foi possível carregar as partidas.</p>
        <p className="mt-1 text-[10.5px] text-stone">{loadError}</p>
        <button
          type="button"
          onClick={() => setReloadKey((value) => value + 1)}
          className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-field hover:text-jungle"
        >
          <RefreshCw size={12} /> Tentar novamente
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mt-4 flex items-center justify-center rounded-[5px] bg-white py-16 shadow-soft">
        <LoaderCircle size={20} className="animate-spin text-field" />
      </div>
    );
  }

  return (
    <div className="mt-4">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-extrabold text-jungle">Placares das partidas</p>
          <p className="mt-0.5 text-[10.5px] text-stone">
            {visible.length} de {matches.length} partidas · {scored} com placar
          </p>
          <p className="mt-1 text-[10.5px] leading-relaxed text-stone">
            Atualize os resultados e a situação de cada jogo.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setReloadKey((value) => value + 1)}
          aria-label="Atualizar partidas"
          title="Atualizar partidas"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#d8e5d3] bg-white text-field transition-colors hover:border-field"
        >
          <RefreshCw size={15} />
        </button>
      </div>

      <div className={cardStrong + " mb-4 p-3"}>
        <div className="grid grid-cols-2 flex-wrap gap-1.5 sm:flex">
          {[{ id: ALL, label: "Todas" }, ...DAYS.map((value) => ({ id: value, label: DAY_LABELS[value] }))].map(
            (entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setDay(entry.id)}
                aria-pressed={day === entry.id}
                className={
                  "rounded-[3px] px-2 py-2.5 text-center text-[9px] font-extrabold uppercase tracking-[0.04em] transition-colors " +
                  (day === entry.id ? "bg-jungle text-white" : "bg-[#f7fff6] text-stone hover:text-jungle")
                }
              >
                {entry.label}
              </button>
            )
          )}
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <select
            value={sport}
            onChange={(event) => setSport(event.target.value)}
            aria-label="Filtrar por modalidade"
            className="h-11 w-full rounded-[4px] border border-[#cfe0cc] bg-white px-2.5 text-[12px] font-bold text-jungle outline-none focus:border-field"
          >
            <option value={ALL}>Todas as modalidades</option>
            {sports.map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
          <select
            value={round}
            onChange={(event) => setRound(event.target.value)}
            aria-label="Filtrar por rodada"
            className="h-11 w-full rounded-[4px] border border-[#cfe0cc] bg-white px-2.5 text-[12px] font-bold text-jungle outline-none focus:border-field"
          >
            <option value={ALL}>Todas as rodadas</option>
            {rounds.map((value) => (
              <option key={value} value={value}>
                {value} ({roundCounts.get(value)})
              </option>
            ))}
          </select>
          <div className="flex min-w-0 items-center gap-2 rounded-[4px] border border-[#cfe0cc] bg-[#fbfff9] px-3 sm:col-span-2">
          <Search size={15} className="shrink-0 text-stone" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar partida"
            aria-label="Buscar partida para atualizar o placar"
            className="h-11 min-w-0 flex-1 bg-transparent text-[16px] font-medium text-ink outline-none placeholder:text-stone/60 sm:text-[12px]"
          />
          </div>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-3 flex items-start gap-2 rounded-[4px] border-l-4 border-red bg-[#fff1f1] p-3 text-[11px] text-[#6b1d1d]"
        >
          <CircleAlert size={14} className="mt-0.5 shrink-0 text-red" />
          {error}
        </div>
      ) : null}

      {visible.length === 0 ? (
        <div className={cardStrong + " px-4 py-10 text-center"}>
          <p className="text-[12px] font-bold text-jungle">Nenhuma partida encontrada.</p>
          <p className="mt-1 text-[10.5px] text-stone">Ajuste o dia, a modalidade, a rodada ou a busca.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {shown.map((match) => {
            const draft = drafts[match.id] || draftFrom(match);
            const dirty = isDirty(match);
            const saving = savingId === match.id;
            return (
              <article key={match.id} className="rounded-[5px] border border-[#d8e5d3] bg-white p-3 shadow-soft">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[9px] font-extrabold uppercase tracking-[0.1em] text-field">
                        {match.sport}
                      </span>
                      {match.phase ? (
                        <span className="rounded-[3px] bg-mint px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase tracking-[0.05em] text-jungle">
                          {match.phase}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-1 text-[13px] font-extrabold leading-tight text-jungle">
                      {match.teamA}
                      <span className="px-1 text-stone">×</span>
                      {match.teamB}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 text-[10px] text-stone">
                      <MapPin size={10} />
                      {match.venue}
                    </p>
                  </div>
                  <div className="shrink-0 rounded-[3px] bg-[#f7fff6] px-2 py-1 text-center">
                    <span className="block text-[9px] font-extrabold text-jungle">{match.day}</span>
                    <span className="mt-0.5 block text-[10.5px] text-stone">{match.time}</span>
                  </div>
                </div>

                <div className="mt-3 rounded-[4px] border border-[#d8e5d3] bg-[#fbfff9] p-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <label className="min-w-0">
                      <span className="mb-1 block truncate text-[9px] font-extrabold uppercase tracking-[0.08em] text-[#40543f]" title={match.teamA}>
                        {match.teamA}
                      </span>
                      <input
                        aria-label={"Placar de " + match.teamA}
                        type="number"
                        min="0"
                        max="999"
                        inputMode="numeric"
                        value={draft.scoreA}
                        onChange={(event) => update(match.id, "scoreA", event.target.value)}
                        placeholder="–"
                        className="h-11 w-full rounded-[4px] border border-[#cfe0cc] bg-white px-2 text-center text-[16px] font-extrabold text-jungle outline-none transition-colors focus:border-field focus:ring-2 focus:ring-field/15"
                      />
                    </label>
                    <label className="min-w-0">
                      <span className="mb-1 block truncate text-[9px] font-extrabold uppercase tracking-[0.08em] text-[#40543f]" title={match.teamB}>
                        {match.teamB}
                      </span>
                      <input
                        aria-label={"Placar de " + match.teamB}
                        type="number"
                        min="0"
                        max="999"
                        inputMode="numeric"
                        value={draft.scoreB}
                        onChange={(event) => update(match.id, "scoreB", event.target.value)}
                        placeholder="–"
                        className="h-11 w-full rounded-[4px] border border-[#cfe0cc] bg-white px-2 text-center text-[16px] font-extrabold text-jungle outline-none transition-colors focus:border-field focus:ring-2 focus:ring-field/15"
                      />
                    </label>
                  </div>
                  <label className="mt-2 block">
                    <span className="mb-1 block text-[9px] font-extrabold uppercase tracking-[0.08em] text-[#40543f]">
                      Situação
                    </span>
                    <select
                      aria-label={"Situação da partida " + match.teamA + " x " + match.teamB}
                      value={draft.status}
                      onChange={(event) => update(match.id, "status", event.target.value)}
                      className="h-11 w-full rounded-[4px] border border-[#cfe0cc] bg-white px-2 text-[12px] font-bold text-jungle outline-none focus:border-field"
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={() => save(match)}
                    disabled={!dirty || savingId !== null}
                    className="mt-2 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-[4px] bg-red px-3 text-[9.5px] font-extrabold uppercase tracking-[0.08em] text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? (
                      <LoaderCircle size={14} className="animate-spin" />
                    ) : (
                      <Save size={14} />
                    )}
                    {saving ? "Salvando..." : "Salvar placar"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {visible.length > limit ? (
        <button
          type="button"
          onClick={() => setLimit((value) => value + PAGE_SIZE)}
          className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-[4px] border border-[#cfe0cc] bg-white px-4 text-[10px] font-extrabold uppercase tracking-[0.08em] text-jungle transition-colors hover:border-field"
        >
          Mostrar mais partidas ({visible.length - limit} restantes)
        </button>
      ) : null}

      <div className="mt-3 rounded-[4px] border border-[#d8e5d3] bg-[#f7fff6] p-3 text-[10px] leading-relaxed text-stone">
        Para publicar no site, a partida precisa estar como <strong className="font-extrabold text-jungle">Encerrada</strong> e
        com os dois placares preenchidos. Ao salvar um placar em partida agendada, a situação muda
        automaticamente para Encerrada.
      </div>
    </div>
  );
}

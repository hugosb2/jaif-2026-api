import { DAY_LABELS } from "../data/constants";
import { roundOf } from "../lib/rounds";
import { CalendarDays, Check, MapPin } from "lucide-react";
import React from "react";

const ALL = "all";
const collator = new Intl.Collator("pt-BR");

function compareMatches(a, b) {
  return String(a.time).localeCompare(String(b.time), "pt-BR") || a.id - b.id;
}

const SHORT_SPORTS = {
  "Baleado Misto": "Baleado",
  "Basquete 3x3 Masculino": "Basquete 3x3",
  "Futsal Feminino": "Futsal fem.",
  "Futsal Masculino": "Futsal masc.",
  "Vôlei de Praia Feminino": "Vôlei praia fem.",
  "Vôlei de Praia Masculino": "Vôlei praia masc.",
  "Vôlei de Quadra Misto": "Vôlei de quadra",
};

function shortSport(sport) {
  return SHORT_SPORTS[sport] || sport;
}

function gameLabel(count) {
  return count === 1 ? "1 jogo" : count + " jogos";
}

function ResultRow({ match: m }) {
  const aWon = m.scoreA > m.scoreB;
  const bWon = m.scoreB > m.scoreA;
  const scoreLabel = m.teamA + " " + m.scoreA + " x " + m.scoreB + " " + m.teamB;
  return <div className="px-5 py-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-extrabold text-jungle">{m.time}</span>
        <span className="text-right text-[9px] font-bold uppercase tracking-[0.05em] text-stone">
          {m.phase || "Partida"}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-2 sm:gap-4">
        <span title={m.teamA} className={"flex min-w-0 flex-1 items-center justify-end gap-1 text-right text-[12.5px] " + (aWon ? "font-extrabold text-jungle" : "font-semibold text-[#40543f]")}>
          <span className="min-w-0 truncate">{m.teamA}</span>
          {aWon ? <Check size={12} strokeWidth={3} className="shrink-0 text-field" aria-hidden="true" /> : null}
        </span>
        <div className="flex shrink-0 items-center gap-1.5 rounded-[5px] bg-ink px-2.5 py-1.5 text-white shadow-soft" title={scoreLabel}>
          <span className="text-[22px] font-extrabold leading-none">
            {m.scoreA}
          </span>
          <span className="text-[12px] font-bold text-mint" aria-hidden="true">×</span>
          <span className="text-[22px] font-extrabold leading-none">
            {m.scoreB}
          </span>
        </div>
        <span title={m.teamB} className={"flex min-w-0 flex-1 items-center justify-start gap-1 text-left text-[12.5px] " + (bWon ? "font-extrabold text-jungle" : "font-semibold text-[#40543f]")}>
          {bWon ? <Check size={12} strokeWidth={3} className="shrink-0 text-field" aria-hidden="true" /> : null}
          <span className="min-w-0 truncate">{m.teamB}</span>
        </span>
      </div>
    </div>;
}

export function ResultsMatches({ matches }) {
  const [day, setDay] = React.useState(ALL);
  const [sport, setSport] = React.useState(ALL);
  const [round, setRound] = React.useState(ALL);
  const days = React.useMemo(() => [...new Set(matches.map((m) => m.day))].sort((a, b) => a.localeCompare(b, "pt-BR")), [matches]);
  const dayMatches = React.useMemo(() => matches.filter((m) => day === ALL || m.day === day), [matches, day]);
  const sportCounts = React.useMemo(() => {
    const counts = new Map();
    for (const match of dayMatches) counts.set(match.sport, (counts.get(match.sport) || 0) + 1);
    return counts;
  }, [dayMatches]);
  const sports = React.useMemo(() => [...sportCounts.keys()].sort((a, b) => collator.compare(a, b)), [sportCounts]);
  const sportsKey = sports.join("|");
  const activeSport = sport === ALL || sportCounts.has(sport) ? sport : ALL;
  const sportMatches = React.useMemo(
    () => dayMatches.filter((m) => activeSport === ALL || m.sport === activeSport),
    [dayMatches, activeSport]
  );
  const roundCounts = React.useMemo(() => {
    const counts = new Map();
    for (const match of sportMatches) {
      const key = roundOf(match.phase);
      if (!key) continue;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return counts;
  }, [sportMatches]);
  const rounds = React.useMemo(() => [...roundCounts.keys()].sort((a, b) => collator.compare(a, b)), [roundCounts]);
  const roundsKey = rounds.join("|");
  const activeRound = round === ALL || roundCounts.has(round) ? round : ALL;
  const bySport = React.useMemo(
    () => sportMatches.filter((m) => activeRound === ALL || roundOf(m.phase) === activeRound),
    [sportMatches, activeRound]
  );

  React.useEffect(() => {
    if (sport !== ALL && !sports.includes(sport)) setSport(ALL);
  }, [sport, sportsKey]);

  React.useEffect(() => {
    if (round !== ALL && !rounds.includes(round)) setRound(ALL);
  }, [round, roundsKey]);

  const grouped = React.useMemo(() => {
    return days.filter((d) => day === ALL || d === day).map((d) => {
      const visibleMatches = bySport.filter((m) => m.day === d);
      const daySports = [...new Set(visibleMatches.map((m) => m.sport))].sort((a, b) => collator.compare(a, b));
      return {
        day: d,
        total: visibleMatches.length,
        sports: daySports.map((s) => {
          const sportMatches = visibleMatches.filter((m) => m.sport === s).sort(compareMatches);
          const venues = [...new Set(sportMatches.map((m) => m.venue).filter(Boolean))];
          return { sport: s, matches: sportMatches, venues };
        }),
      };
    }).filter((entry) => entry.total > 0);
  }, [days, bySport, day]);

  return <div className="overflow-hidden rounded-[5px] bg-white shadow-card">
      <div className="border-b border-mint bg-[#f7fff6] px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[9px] font-extrabold uppercase tracking-[0.08em] text-stone">Dia</span>
          <span className="text-[10px] text-stone">{bySport.length} de {matches.length} jogos</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setDay(ALL)} aria-pressed={day === ALL} className={"rounded-[4px] border px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.05em] transition-colors " + (day === ALL ? "border-gold-bright bg-gold text-gold-ink" : "border-sage bg-white text-jungle hover:border-field")}>
            Todos os dias
          </button>
          {days.map((d) => <button key={d} type="button" onClick={() => setDay(d)} aria-pressed={day === d} className={"rounded-[4px] border px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.05em] transition-colors " + (day === d ? "border-gold-bright bg-gold text-gold-ink" : "border-sage bg-white text-jungle hover:border-field")}>
              {d}
            </button>)}
        </div>
        <p className="mt-4 text-[9px] font-extrabold uppercase tracking-[0.08em] text-stone">Modalidade</p>
        <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4">
          <button type="button" onClick={() => setSport(ALL)} aria-pressed={activeSport === ALL} className={"flex min-w-0 items-center justify-between gap-2 rounded-[4px] border px-2.5 py-2 text-left text-[10.5px] font-extrabold transition-colors " + (activeSport === ALL ? "border-ink bg-ink text-white" : "border-sage bg-white text-jungle hover:border-field")}>
            <span className="min-w-0 leading-tight">Todas</span>
            <span className={"shrink-0 rounded-[3px] px-1.5 py-0.5 text-[8.5px] " + (activeSport === ALL ? "bg-white/10 text-white" : "bg-mint text-jungle")}>
              {dayMatches.length}
            </span>
          </button>
          {sports.map((s) => {
            const active = activeSport === s;
            return <button key={s} type="button" onClick={() => setSport(active ? ALL : s)} aria-pressed={active} title={s} className={"flex min-w-0 items-center justify-between gap-2 rounded-[4px] border px-2.5 py-2 text-left text-[10.5px] font-extrabold transition-colors " + (active ? "border-ink bg-ink text-white" : "border-sage bg-white text-jungle hover:border-field")}>
                <span className="min-w-0 leading-tight">{shortSport(s)}</span>
                <span className={"shrink-0 rounded-[3px] px-1.5 py-0.5 text-[8.5px] " + (active ? "bg-white/10 text-white" : "bg-mint text-jungle")}>
                  {sportCounts.get(s)}
                </span>
              </button>;
          })}
        </div>
        {rounds.length > 0 ? <>
          <p className="mt-4 text-[9px] font-extrabold uppercase tracking-[0.08em] text-stone">Rodada</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button type="button" onClick={() => setRound(ALL)} aria-pressed={activeRound === ALL} className={"rounded-[4px] border px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.05em] transition-colors " + (activeRound === ALL ? "border-field bg-field text-white" : "border-sage bg-white text-jungle hover:border-field")}>
              Todas
            </button>
            {rounds.map((r) => <button key={r} type="button" onClick={() => setRound(r)} aria-pressed={activeRound === r} title={r} className={"rounded-[4px] border px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.05em] transition-colors " + (activeRound === r ? "border-field bg-field text-white" : "border-sage bg-white text-jungle hover:border-field")}>
                {r} <span className={"opacity-60"}>{roundCounts.get(r)}</span>
              </button>)}
          </div>
        </> : null}
      </div>
      <div className="p-4 sm:p-5">
        {grouped.length === 0 ? <div className="rounded-[4px] border border-dashed border-sage bg-[#fbfff9] px-5 py-10 text-center text-[12px] text-stone">
            Nenhum resultado encontrado para os filtros selecionados.
          </div> : grouped.map((entry, entryIndex) => <div key={entry.day} className={entryIndex ? "mt-7" : ""}>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <CalendarDays size={14} className="text-field" />
                <h3 className="text-[13px] font-extrabold text-jungle">{DAY_LABELS[entry.day] || entry.day}</h3>
                <span className="rounded-[3px] bg-mint px-2 py-0.5 text-[8.5px] font-extrabold uppercase tracking-[0.06em] text-jungle">
                  {gameLabel(entry.total)}
                </span>
              </div>
              <div className="space-y-4">
                {entry.sports.map((group) => <div key={group.sport} className="overflow-hidden rounded-[5px] border border-mint">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 bg-[#f7fff6] px-5 py-4">
                      <h4 className="text-[11px] font-extrabold text-jungle">{group.sport}</h4>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] font-bold uppercase tracking-[0.05em] text-stone">
                        {group.venues.length > 0 ? <span className="inline-flex min-w-0 items-center gap-1">
                            <MapPin size={11} className="shrink-0" />
                            <span className="truncate">{group.venues.join(" · ")}</span>
                          </span> : null}
                        <span>{gameLabel(group.matches.length)}</span>
                      </div>
                    </div>
                    <div className="divide-y divide-mint">
                      {group.matches.map((m) => <ResultRow key={m.id} match={m} />)}
                    </div>
                  </div>)}
              </div>
            </div>)}
      </div>
    </div>;
}

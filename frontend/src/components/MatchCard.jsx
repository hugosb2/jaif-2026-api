import { Clock, MapPin } from "lucide-react";

export function MatchCard({ match, showScore = true }) {
  const hasScore =
    showScore &&
    match.scoreA !== null &&
    match.scoreA !== undefined &&
    match.scoreB !== null &&
    match.scoreB !== undefined;

  if (match.ceremony) {
    return (
      <article className="flex flex-col gap-2 rounded-[5px] border border-gold/60 bg-gold/15 p-5 sm:flex-row sm:items-center sm:gap-5">
        <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-jungle sm:w-16">
          <Clock size={14} />
          {match.time}
        </span>
        <div className="flex-1">
          <p className="text-[13px] font-extrabold text-jungle">{match.sport}</p>
          <p className="mt-1 text-[12px] text-[#40543f]">{match.note}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-stone">
          <MapPin size={13} />
          {match.venue}
        </span>
      </article>
    );
  }

  return (
    <article className="flex flex-col gap-3 rounded-[5px] bg-white p-4 shadow-soft transition-transform duration-300 hover:-translate-y-0.5 sm:flex-row sm:items-center sm:gap-5">
      <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-jungle sm:w-16">
        <Clock size={14} />
        {match.time}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-stone">
            {match.sport}
          </span>
          {match.phase ? (
            <span className="rounded-[3px] bg-mint px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.06em] text-jungle">
              {match.phase}
            </span>
          ) : null}
          {match.status === "live" ? (
            <span className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#fdecec] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.06em] text-red">
              <span className="h-1.5 w-1.5 rounded-full bg-red" />
              Em andamento
            </span>
          ) : null}
          {match.status === "cancelled" ? (
            <span className="rounded-[3px] bg-[#fdecec] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.06em] text-red">
              Cancelada
            </span>
          ) : null}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-[13px] font-extrabold text-jungle sm:text-[14px]">{match.teamA}</span>
          {hasScore ? (
            <span className="rounded-[3px] bg-ink px-2 py-0.5 text-[11px] font-extrabold text-white">
              {match.scoreA} – {match.scoreB}
            </span>
          ) : (
            <span className="px-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-stone">
              ×
            </span>
          )}
          <span className="text-[13px] font-extrabold text-jungle sm:text-[14px]">{match.teamB}</span>
        </div>
      </div>
      <span className="inline-flex items-center gap-1.5 text-[11px] text-stone sm:max-w-44">
        <MapPin size={13} className="shrink-0" />
        {match.venue}
      </span>
    </article>
  );
}

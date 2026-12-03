import { Clock, MapPin } from "lucide-react";
export function MatchCard({ match: d }) {
  const v = d.scoreA !== null && d.scoreA !== void 0 && d.scoreB !== null && d.scoreB !== void 0;
  return d.ceremony ? (
    <article className="flex flex-col gap-2 rounded-[5px] border border-gold/60 bg-gold/15 p-5 sm:flex-row sm:items-center sm:gap-5">
      <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-jungle sm:w-16">
        <Clock size={14} />
        {d.time}
      </span>
      <div className="flex-1">
        <p className="text-[13px] font-extrabold text-jungle">{d.sport}</p>
        <p className="mt-1 text-[12px] text-[#40543f]">{d.note}</p>
      </div>
      <span className="inline-flex items-center gap-1.5 text-[11px] text-stone">
        <MapPin size={13} />
        {d.venue}
      </span>
    </article>
  ) : (
    <article className="flex flex-col gap-3 rounded-[5px] bg-white p-4 shadow-soft transition-transform duration-300 hover:-translate-y-0.5 sm:flex-row sm:items-center sm:gap-5">
      <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-jungle sm:w-16">
        <Clock size={14} />
        {d.time}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-stone">
            {d.sport}
          </span>
          {d.phase ? (
            <span className="rounded-[3px] bg-mint px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.06em] text-jungle">
              {d.phase}
            </span>
          ) : null}
          {d.status === "live" ? (
            <span className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#fdecec] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.06em] text-red">
              <span className="h-1.5 w-1.5 rounded-full bg-red" />
              Em andamento
            </span>
          ) : null}
          {d.status === "cancelled" ? (
            <span className="rounded-[3px] bg-[#fdecec] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.06em] text-red">
              Cancelada
            </span>
          ) : null}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-[13px] font-extrabold text-jungle sm:text-[14px]">{d.teamA}</span>
          {v ? (
            <span className="rounded-[3px] bg-ink px-2 py-0.5 text-[11px] font-extrabold text-white">
              {d.scoreA} – {d.scoreB}
            </span>
          ) : (
            <span className="px-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-stone">
              ×
            </span>
          )}
          <span className="text-[13px] font-extrabold text-jungle sm:text-[14px]">{d.teamB}</span>
        </div>
      </div>
      <span className="inline-flex items-center gap-1.5 text-[11px] text-stone sm:max-w-44">
        <MapPin size={13} className="shrink-0" />
        {d.venue}
      </span>
    </article>
  );
}

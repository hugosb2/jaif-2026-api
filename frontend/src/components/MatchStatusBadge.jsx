import { MATCH_STATUS } from "../data/constants";
export function MatchStatusBadge({ status: d }) {
  const v = MATCH_STATUS[d] || MATCH_STATUS.scheduled;
  return (
    <span
      className={
        "inline-flex items-center gap-1.5 rounded-[3px] px-2 py-0.5 text-[8.5px] font-extrabold uppercase tracking-[0.06em] " +
        v.className
      }
    >
      {d === "live" ? <span className="h-1.5 w-1.5 rounded-full bg-red" /> : null}
      {v.label}
    </span>
  );
}

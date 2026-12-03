import { CAMPUS_STATUS } from "../data/constants";
export function CampusStatusBadge({ status: d }) {
  const v = CAMPUS_STATUS[d] || CAMPUS_STATUS.pending;
  return (
    <span
      className={
        "inline-flex rounded-[3px] px-2 py-0.5 text-[8.5px] font-extrabold uppercase tracking-[0.05em] " +
        v.className
      }
    >
      {v.label}
    </span>
  );
}

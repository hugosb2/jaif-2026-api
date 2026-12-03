import { labelClass } from "../data/constants";
export function Field({ label: d, children: v, className: f = "" }) {
  return (
    <div className={f}>
      <span className={labelClass}>{d}</span>
      {v}
    </div>
  );
}

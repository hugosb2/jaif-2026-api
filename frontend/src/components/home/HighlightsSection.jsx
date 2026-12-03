import { STATS } from "../../data/constants";
import { SITE_HIGHLIGHT_ICONS } from "../../data/navigation";
import { Counter } from "../Counter";
export function HighlightsSection() {
  return <div className="relative z-20 -mt-14 sm:-mt-16">
      <div className="container-if">
        <div className="grid grid-cols-2 gap-x-4 gap-y-5 rounded-[5px] bg-foam/95 px-5 py-5 shadow-stamp sm:grid-cols-4 sm:px-7">
          {STATS.map((d, v) => {
          const Icon = SITE_HIGHLIGHT_ICONS[v];
          return <div key={v} className="flex items-center gap-3 sm:justify-center">
                <Icon size={26} strokeWidth={1.7} className="shrink-0 text-red" aria-hidden="true" />
                <div>
                  <p className="text-[22px] font-extrabold leading-none text-ink">
                    <Counter value={d.value} />
                  </p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#40543f]">
                    {d.label}
                  </p>
                </div>
              </div>;
        })}
        </div>
      </div>
    </div>;
}
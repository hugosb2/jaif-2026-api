import { SCHEDULE_DAY_TABS } from "../../data/navigation";
import { ArrowRight } from "lucide-react";
export function ModalitiesSection({
  onChange: d
}) {
  return <section className="bg-mint pb-14 pt-20">
      <div className="container-if">
        <div className="relative">
          <span className="absolute bottom-full left-0 z-10 inline-flex items-center rounded-t-[5px] border-2 border-b-0 border-red-deep bg-red px-4 pb-1.5 pt-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white">
            Acompanhe os jogos
          </span>
          <div className="grid gap-3 rounded-[5px] bg-field/95 p-3 shadow-card sm:grid-cols-3">
            {SCHEDULE_DAY_TABS.map((v, __i) => {
            return <button key={__i} type="button" onClick={() => {
              return d(v.tab);
            }} className="group flex items-center justify-between gap-3 rounded-[4px] bg-moss px-4 py-3.5 text-left transition-colors hover:bg-[#3c843a]">
                  <span>
                    <span className="block text-[13px] font-bold text-white">{v.title}</span>
                    <span className="mt-0.5 block text-[11px] text-white/75">{v.hint}</span>
                  </span>
                  <ArrowRight size={16} className="shrink-0 text-white/70 transition-transform group-hover:translate-x-1" />
                </button>;
          })}
          </div>
        </div>
      </div>
    </section>;
}
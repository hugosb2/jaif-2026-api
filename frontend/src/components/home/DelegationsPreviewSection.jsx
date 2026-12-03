import { HIGHLIGHTS } from "../../data/constants";
import { SITE_HIGHLIGHT_FEATURE_ICONS } from "../../data/navigation";
import { Reveal } from "../Reveal";
export function DelegationsPreviewSection() {
  return <section className="relative overflow-hidden bg-[linear-gradient(180deg,#cfe5cd,#b9cfa9_60%,#9bbb78)] py-16">
      <div className="container-if">
        <div className="max-w-2xl">
          <p className="eyebrow">Por que acompanhar</p>
          <h2 className="section-title mt-2">O que o JAIF tem?</h2>
          <p className="mt-3 text-[14px] leading-relaxed text-[#40543f] sm:text-[15px]">
            Esporte, convivência e representatividade entre os campi do Instituto Federal Baiano.
          </p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((d, v) => {
          const Icon = SITE_HIGHLIGHT_FEATURE_ICONS[v];
          return <Reveal key={v} delay={v * 80} className="h-full">
                <article className="flex h-full flex-col rounded-[5px] border border-white/40 bg-white/55 p-5 backdrop-blur-sm transition-transform duration-300 hover:-translate-y-1">
                  <span className="flex h-11 w-11 items-center justify-center rounded-[5px] bg-jungle text-mint">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-4 text-[11.5px] font-extrabold uppercase tracking-[0.1em] text-jungle">
                    {d.title}
                  </h3>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-[#40543f]">{d.text}</p>
                </article>
              </Reveal>;
        })}
        </div>
      </div>
    </section>;
}
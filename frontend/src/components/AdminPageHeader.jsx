import { ADMIN_PAGE_META } from "../data/navigation";
import { ArrowUpRight } from "lucide-react";
export function AdminPageHeader({ tab: d }) {
  const v = ADMIN_PAGE_META[d];
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#dce8d7] pb-5">
      <div>
        <p className="eyebrow">{v.eyebrow}</p>
        <h1 className="section-title mt-2">{v.title}</h1>
        <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-stone">{v.description}</p>
      </div>
      <a
        href="/"
        target="_blank"
        rel="noreferrer"
        className="btn-ocean hidden shrink-0 sm:inline-flex"
      >
        Ver site
        <ArrowUpRight size={14} />
      </a>
    </div>
  );
}

import { ADMIN_TABS } from "../data/navigation";
import { LogOut } from "lucide-react";
export function AdminMobileNav({
  tab: d,
  onChange: v,
  onLogout: f
}) {
  return <div className="sticky top-0 z-40 bg-ink text-white lg:hidden">
      <div className="flex items-center justify-between px-5 py-3">
        <a href="/" aria-label="JAIF — ir para o site">
          <img src="/logo.png" alt="JAIF — Jogos Acadêmicos do IF Baiano" className="h-8 w-auto brightness-0 invert" />
        </a>
        <button type="button" onClick={f} className="inline-flex items-center gap-1.5 rounded-[3px] border border-white/15 px-2.5 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-foam/70">
          <LogOut size={13} />
          Sair
        </button>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-2" aria-label="Seções do painel">
        {ADMIN_TABS.map((R, __i) => {
        const I = R.icon,
          T = d === R.id;
        return <button key={__i} type="button" onClick={() => {
          return v(R.id);
        }} aria-current={T ? "page" : void 0} className={"flex shrink-0 items-center gap-1.5 rounded-[3px] px-2.5 py-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.05em] transition-colors " + (T ? "bg-white/10 text-gold" : "text-foam/55")}>
              <I size={13} />
              {R.label}
            </button>;
      })}
      </nav>
    </div>;
}
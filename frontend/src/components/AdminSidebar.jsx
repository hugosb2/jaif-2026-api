import { ADMIN_TABS } from "../data/navigation";
import { ArrowUpRight, LogOut } from "lucide-react";
export function AdminSidebar({
  tab: d,
  onChange: v,
  admin: f,
  onLogout: R
}) {
  return <aside className="sticky top-0 hidden h-screen flex-col overflow-y-auto bg-ink px-5 py-6 text-white lg:flex">
      <a href="/" className="w-fit" aria-label="JAIF — ir para o site">
        <img src="/logo.png" alt="JAIF — Jogos Acadêmicos do IF Baiano" className="h-9 w-auto brightness-0 invert" />
      </a>
      <p className="mt-5 text-[8.5px] font-extrabold uppercase tracking-[0.2em] text-gold">
        Painel administrativo
      </p>
      <nav className="mt-7 space-y-1" aria-label="Seções do painel">
        {ADMIN_TABS.map((I, __i) => {
        const T = I.icon,
          E = d === I.id;
        return <button key={__i} type="button" onClick={() => {
          return v(I.id);
        }} aria-current={E ? "page" : void 0} className={"flex w-full items-center gap-2.5 rounded-[4px] px-3 py-2.5 text-left text-[11.5px] font-bold transition-colors " + (E ? "bg-white/10 text-white" : "text-foam/55 hover:bg-white/5 hover:text-white")}>
              <T size={16} className={E ? "text-gold" : ""} />
              {I.label}
              {E ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-gold" /> : null}
            </button>;
      })}
      </nav>
      <div className="mt-auto border-t border-white/10 pt-5">
        <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-foam/60 transition-colors hover:text-gold">
          Ver site
          <ArrowUpRight size={13} />
        </a>
        <p className="mt-5 text-[8.5px] font-extrabold uppercase tracking-[0.16em] text-foam/35">
          Conectado como
        </p>
        <p className="mt-1 truncate text-[12px] font-extrabold text-white">{f.name}</p>
        <p className="truncate text-[10px] text-foam/50">{f.email}</p>
        <button type="button" onClick={R} className="mt-4 inline-flex items-center gap-1.5 rounded-[3px] border border-white/15 px-2.5 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.1em] text-foam/65 transition-colors hover:border-red hover:text-white">
          <LogOut size={12} />
          Sair
        </button>
      </div>
    </aside>;
}
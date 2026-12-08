import { ADMIN_MORE_TABS, ADMIN_PRIMARY_TABS } from "../data/navigation";
import { ArrowUpRight, ChevronDown, LogOut, MoreHorizontal } from "lucide-react";
import React from "react";

export function AdminSidebar({ tab, onChange, admin, onLogout }) {
  const [moreOpen, setMoreOpen] = React.useState(false);
  const primaryTabs = ADMIN_PRIMARY_TABS.filter(
    (item) => !item.adminOnly || admin.role === "admin",
  );
  const moreTabs = ADMIN_MORE_TABS.filter(
    (item) => !item.adminOnly || admin.role === "admin",
  );
  const moreActive = moreTabs.some((item) => item.id === tab);
  const moreKey = moreTabs.map((item) => item.id).join("|");

  React.useEffect(() => {
    if (moreActive) {
      setMoreOpen(true);
    }
  }, [moreActive, moreKey]);

  return (
    <aside className="sticky top-0 hidden h-screen flex-col overflow-y-auto bg-ink px-5 py-6 text-white lg:flex">
      <a href="/" className="w-fit" aria-label="JAIF — ir para o site">
        <img
          src="/marca-jaif-2026.png"
          alt="JAIF 2026 — Jogos Acadêmicos do IF Baiano"
          className="h-11 w-auto"
        />
      </a>
      <p className="mt-5 text-[8.5px] font-extrabold uppercase tracking-[0.2em] text-gold">
        Painel administrativo
      </p>
      <nav className="mt-7 space-y-1" aria-label="Seções do painel">
        {primaryTabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              aria-current={active ? "page" : undefined}
              className={
                "flex w-full items-center gap-2.5 rounded-[4px] px-3 py-2.5 text-left text-[11.5px] font-bold transition-colors " +
                (active ? "bg-white/10 text-white" : "text-foam/55 hover:bg-white/5 hover:text-white")
              }
            >
              <Icon size={16} className={active ? "text-gold" : ""} />
              {item.label}
              {active ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-gold" /> : null}
            </button>
          );
        })}
        {moreTabs.length > 0 ? (
          <div>
            <button
              type="button"
              onClick={() => setMoreOpen((open) => !open)}
              aria-expanded={moreOpen}
              aria-controls="admin-more-desktop"
              className={
                "flex w-full items-center gap-2.5 rounded-[4px] px-3 py-2.5 text-left text-[11.5px] font-bold transition-colors " +
                (moreActive || moreOpen
                  ? "bg-white/10 text-white"
                  : "text-foam/55 hover:bg-white/5 hover:text-white")
              }
            >
              <MoreHorizontal
                size={16}
                className={moreActive || moreOpen ? "text-gold" : ""}
              />
              Mais opções
              <ChevronDown
                size={13}
                className="ml-auto shrink-0"
                style={{
                  transform: moreOpen ? "rotate(180deg)" : "none",
                  transition: "transform 160ms ease",
                }}
              />
            </button>
            {moreOpen ? (
              <div
                id="admin-more-desktop"
                className="space-y-1 border-l border-white/10"
                style={{ marginTop: 4, marginLeft: 12, paddingLeft: 8 }}
              >
                {moreTabs.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onChange(item.id)}
                      aria-current={active ? "page" : undefined}
                      className={
                        "flex w-full items-center gap-2.5 rounded-[4px] px-3 py-2 text-left text-[11px] font-bold transition-colors " +
                        (active
                          ? "bg-white/10 text-white"
                          : "text-foam/55 hover:bg-white/5 hover:text-white")
                      }
                    >
                      <Icon size={15} className={active ? "text-gold" : ""} />
                      {item.label}
                      {active ? (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-gold" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : null}
      </nav>
      <div className="mt-auto border-t border-white/10 pt-5">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-foam/60 transition-colors hover:text-gold"
        >
          Ver site
          <ArrowUpRight size={13} />
        </a>
        <p className="mt-5 text-[8.5px] font-extrabold uppercase tracking-[0.16em] text-foam/35">
          Conectado como
        </p>
        <p className="mt-1 truncate text-[12px] font-extrabold text-white">{admin.name}</p>
        <p className="truncate text-[10px] text-foam/50">{admin.email}</p>
        <p className="mt-1 text-[8px] font-extrabold uppercase tracking-[0.12em] text-gold">
          {admin.role === "admin" ? "Administrador" : "Editor de dados"}
        </p>
        <button
          type="button"
          onClick={onLogout}
          className="mt-4 inline-flex items-center gap-1.5 rounded-[3px] border border-white/15 px-2.5 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.1em] text-foam/65 transition-colors hover:border-red hover:text-white"
        >
          <LogOut size={12} />
          Sair
        </button>
      </div>
    </aside>
  );
}

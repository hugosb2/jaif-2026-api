import { ADMIN_MORE_TABS, ADMIN_PRIMARY_TABS } from "../data/navigation";
import { ChevronDown, LogOut } from "lucide-react";
import React from "react";

export function AdminMobileNav({ tab, onChange, onLogout, admin }) {
  const [moreOpen, setMoreOpen] = React.useState(false);
  const moreRef = React.useRef(null);
  const primaryTabs = ADMIN_PRIMARY_TABS.filter(
    (item) => !item.adminOnly || admin?.role === "admin",
  );
  const moreTabs = ADMIN_MORE_TABS.filter(
    (item) => !item.adminOnly || admin?.role === "admin",
  );
  const moreActive = moreTabs.some((item) => item.id === tab);
  const columns = primaryTabs.length + (moreTabs.length > 0 ? 1 : 0);

  React.useEffect(() => {
    setMoreOpen(false);
  }, [tab]);

  React.useEffect(() => {
    if (!moreOpen) {
      return;
    }
    function handlePointerDown(event) {
      if (!moreRef.current?.contains(event.target)) {
        setMoreOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMoreOpen(false);
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [moreOpen]);

  return (
    <div className="sticky top-0 z-40 bg-ink text-white lg:hidden">
      <style>{`
        @media (max-width: 520px) {
          .admin-mobile-tab,
          .admin-mobile-more {
            font-size: 8.5px;
            gap: 3px;
            padding-left: 3px;
            padding-right: 3px;
          }
        }
        @media (max-width: 480px) {
          .admin-mobile-tab-icon {
            display: none;
          }
          .admin-mobile-tab,
          .admin-mobile-more {
            font-size: 8px;
            gap: 2px;
            padding-left: 2px;
            padding-right: 2px;
          }
        }
        @media (max-width: 380px) {
          .admin-mobile-tab,
          .admin-mobile-more {
            font-size: 7.5px;
            gap: 1px;
            padding-left: 1px;
            padding-right: 1px;
          }
        }
      `}</style>
      <div className="flex items-center justify-between px-5 py-3">
        <a href="/" aria-label="JAIF — ir para o site">
          <img
            src="/marca-jaif-2026.png"
            alt="JAIF 2026 — Jogos Acadêmicos do IF Baiano"
            className="h-10 w-auto"
          />
        </a>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 rounded-[3px] border border-white/15 px-2.5 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-foam/70"
        >
          <LogOut size={13} />
          Sair
        </button>
      </div>
      <nav
        className="relative gap-1 px-3 pb-2"
        style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        aria-label="Seções do painel"
      >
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
                "admin-mobile-tab flex min-w-0 items-center justify-center gap-1 rounded-[3px] px-1.5 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.05em] transition-colors " +
                (active ? "bg-white/10 text-gold" : "text-foam/55 hover:bg-white/5 hover:text-white")
              }
            >
              <Icon size={12} className="admin-mobile-tab-icon shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
        {moreTabs.length > 0 ? (
          <div ref={moreRef} className="relative min-w-0">
            <button
              type="button"
              onClick={() => setMoreOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={moreOpen}
              aria-controls="admin-more-menu"
              className={
                "admin-mobile-more flex w-full min-w-0 items-center justify-center gap-1 rounded-[3px] px-1.5 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.05em] transition-colors " +
                (moreActive || moreOpen
                  ? "bg-white/10 text-gold"
                  : "text-foam/55 hover:bg-white/5 hover:text-white")
              }
            >
              <span className="truncate">Mais opções</span>
              <ChevronDown
                size={11}
                className="shrink-0"
                style={{
                  transform: moreOpen ? "rotate(180deg)" : "none",
                  transition: "transform 160ms ease",
                }}
              />
            </button>
            {moreOpen ? (
              <div
                id="admin-more-menu"
                role="menu"
                aria-label="Mais opções do painel"
                className="absolute z-50 mt-2 overflow-hidden rounded-[5px] border border-white/10 bg-ink p-2 shadow-panel"
                style={{ top: "100%", right: 0, width: 224 }}
              >
                {moreTabs.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onChange(item.id);
                        setMoreOpen(false);
                      }}
                      className={
                        "flex w-full items-center gap-2 rounded-[3px] px-2.5 py-2 text-left text-[10px] font-bold transition-colors " +
                        (active
                          ? "bg-white/10 text-white"
                          : "text-foam/55 hover:bg-white/5 hover:text-white")
                      }
                    >
                      <Icon size={14} className={active ? "text-gold" : ""} />
                      <span>{item.label}</span>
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
    </div>
  );
}

import { SITE_TABS } from "../data/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import React from "react";
export function SiteHeader({
  active: d,
  onChange: v
}) {
  const [f, R] = React.useState(!1),
    [I, T] = React.useState(!1);
  React.useEffect(() => {
    const S = () => {
      return T(window.scrollY > 28);
    };
    S();
    window.addEventListener("scroll", S, {
      passive: !0
    });
    return () => {
      return window.removeEventListener("scroll", S);
    };
  }, []);
  React.useEffect(() => {
    if (!f) {
      return;
    }
    const S = F => {
      F.key === "Escape" && R(!1);
    };
    window.addEventListener("keydown", S);
    return () => {
      return window.removeEventListener("keydown", S);
    };
  }, [f]);
  const E = S => {
    v(S);
    R(!1);
  };
  return <header className={"fixed inset-x-0 top-0 z-50 transition-colors duration-300 " + (f || I ? "bg-ink shadow-[0_1px_0_rgba(255,255,255,0.08)]" : "bg-transparent")}>
      <div className="container-if flex h-24 items-center justify-between gap-4">
        <button type="button" onClick={() => {
        return E("visao");
      }} className="flex min-w-0 shrink-0 items-center gap-3 text-left" aria-label="IF Baiano — Central dos Jogos JAIF 2026">
          <img
            src="/ifbaiano-branco.png"
            alt="Instituto Federal de Educação, Ciência e Tecnologia Baiano"
            className="w-auto"
            style={{ height: "clamp(3.25rem, 5.5vw, 3.75rem)" }}
          />
          <span className="hidden h-8 w-px bg-white/20 sm:block lg:hidden" />
          <span className="hidden text-[9px] font-bold uppercase leading-[1.35] tracking-[0.18em] text-foam/75 sm:block lg:hidden">
            Central
            <br />
            dos Jogos
          </span>
        </button>
        <nav className="hidden items-center gap-5 lg:flex xl:gap-7" aria-label="Navegação principal">
          {SITE_TABS.map((S, __i) => {
          return <button key={__i} type="button" onClick={() => {
            return E(S.id);
          }} aria-current={d === S.id ? "page" : void 0} className={"text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors " + (d === S.id ? "text-[#41ff3e]" : "text-white hover:text-foam hover:underline")}>
                {S.label}
              </button>;
        })}
        </nav>
        <button type="button" onClick={() => {
        return R(S => {
          return !S;
        });
      }} aria-expanded={f} aria-controls="menu-mobile" aria-label={f ? "Fechar menu" : "Abrir menu"} className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-white/20 text-white transition-colors hover:border-white/40 lg:hidden">
          {f ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {f ? <nav id="menu-mobile" className="animate-[fadein_0.25s_ease-out] border-t border-white/10 bg-ink px-5 pb-6 pt-2 lg:hidden" aria-label="Menu móvel">
          {SITE_TABS.map((S, __i) => {
        return <button key={__i} type="button" onClick={() => {
          return E(S.id);
        }} aria-current={d === S.id ? "page" : void 0} className={"flex w-full items-center justify-between border-b border-white/5 py-3.5 text-left text-[12px] font-bold uppercase tracking-[0.08em] " + (d === S.id ? "text-[#41ff3e]" : "text-white")}>
                {S.label}
                <ArrowRight size={15} className="text-white/30" />
              </button>;
      })}
        </nav> : null}
    </header>;
}
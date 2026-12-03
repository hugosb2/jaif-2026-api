import { loginInputClass } from "../data/constants";
import { request } from "../lib/api";
import { ArrowLeft, ArrowRight, CircleAlert, Eye, EyeOff, LoaderCircle, Lock, Mail, MapPin, ShieldCheck } from "lucide-react";
import React, { Fragment } from "react";
export function LoginScreen() {
  const [d, v] = React.useState(""),
    [f, R] = React.useState(""),
    [I, T] = React.useState(!1),
    [E, S] = React.useState({}),
    [F, M] = React.useState(""),
    [z, L] = React.useState(!1);
  React.useEffect(() => {
    const W = document.title;
    document.title = "Acesso administrativo · JAIF 2026";
    const K = document.createElement("meta");
    K.name = "robots";
    K.content = "noindex, nofollow";
    document.head.appendChild(K);
    let D = !0;
    request("/auth/me").then(() => {
      D && window.location.replace("/admin");
    }).catch(() => {});
    return () => {
      D = !1;
      document.title = W;
      K.remove();
    };
  }, []);
  async function _(W) {
    W.preventDefault();
    const K = {},
      D = d.trim();
    if (D ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(D) || (K.email = "Informe um e-mail válido.") : K.email = "Informe o e-mail de administrador.", f ? f.length < 6 && (K.password = "A senha deve ter pelo menos 6 caracteres.") : K.password = "Informe a senha.", S(K), M(""), !(Object.keys(K).length > 0)) {
      L(!0);
      try {
        await request("/auth/login", {
          method: "POST",
          body: {
            email: D,
            password: f
          }
        });
        return window.location.assign("/admin");
      } catch (X) {
        return X.status === 401 ? M("E-mail ou senha incorretos.") : X.status === 429 ? M("Muitas tentativas. Aguarde alguns minutos e tente novamente.") : M("Não foi possível conectar ao servidor. Tente novamente.");
      } finally {
        L(!1);
      }
    }
  }
  return <div className="min-h-screen overflow-x-hidden bg-wash lg:grid lg:grid-cols-[1.08fr_0.92fr]">
      <aside className="relative hidden overflow-hidden bg-[linear-gradient(150deg,#031f05_0%,#0a3b13_42%,#157522_100%)] p-10 text-white lg:flex lg:flex-col xl:p-14">
        <div aria-hidden="true" className="pointer-events-none absolute -right-28 top-16 h-[340px] w-[340px] rounded-full border-[38px] border-white/[0.04]" />
        <a href="/" className="relative inline-flex w-fit" aria-label="JAIF 2026 — página inicial">
          <img src="/marca-jaif-2026.png" alt="JAIF 2026 — Jogos Acadêmicos do IF Baiano" className="h-16 w-auto drop-shadow-[0_10px_28px_rgba(0,0,0,0.35)]" />
        </a>
        <div className="relative my-auto max-w-md py-12">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-gold">
            Área restrita
          </p>
          <h1 className="mt-3 text-[38px] font-extrabold leading-[1.05] tracking-[-0.02em] xl:text-[44px]">
            Gestão do <span className="text-gold">JAIF 2026</span>
          </h1>
          <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-foam/75">
            Espaço exclusivo da equipe de organização para administrar as informações da Central dos
            Jogos.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            {["Programação", "Resultados", "Delegações"].map((W, __i) => {
            return <span key={__i} className="rounded-[3px] border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[8.5px] font-extrabold uppercase tracking-[0.12em] text-foam/75">
                  {W}
                </span>;
          })}
          </div>
        </div>
        <div className="relative flex items-center gap-2 border-t border-white/10 pt-5 text-[9px] font-extrabold uppercase tracking-[0.12em] text-foam/45">
          <MapPin size={12} className="text-gold" />
          Campus Itapetinga · Bahia<span className="ml-auto">IF Baiano</span>
        </div>
      </aside>
      <main className="relative flex min-h-screen flex-col justify-start px-5 py-10 sm:px-8 lg:justify-center lg:py-14">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 hidden h-64 w-64 rounded-full border-[26px] border-[#e3efdd] lg:block" />
        <div className="relative mx-auto w-full max-w-[400px]">
          <div className="flex items-center justify-between gap-4">
            <a href="/" className="lg:hidden" aria-label="JAIF 2026 — página inicial">
              <img src="/marca-jaif-2026.png" alt="JAIF 2026 — Jogos Acadêmicos do IF Baiano" className="h-16 w-auto drop-shadow-[0_10px_28px_rgba(0,0,0,0.35)]" />
            </a>
            <a href="/" className="ml-auto inline-flex items-center gap-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-stone transition-colors hover:text-jungle">
              <ArrowLeft size={13} />
              Voltar ao site
            </a>
          </div>
          <div className="mt-7 lg:mt-10">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] bg-mint text-jungle">
                <ShieldCheck size={20} />
              </span>
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-field">
                  JAIF 2026
                </p>
                <h2 className="text-[20px] font-extrabold leading-tight text-jungle">
                  Acesso administrativo
                </h2>
              </div>
            </div>
            <p className="mt-4 text-[12.5px] leading-relaxed text-stone">
              Entre com o e-mail e a senha de administrador para gerenciar o conteúdo do site.
            </p>
            <form className="mt-6 space-y-4" onSubmit={_} noValidate={!0}>
              <div>
                <label htmlFor="admin-email" className="block text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#40543f]">
                  E-mail
                </label>
                <div className="relative mt-1.5">
                  <Mail size={15} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone" />
                  <input id="admin-email" name="email" type="email" inputMode="email" autoComplete="username" spellCheck={!1} value={d} onChange={W => {
                  v(W.target.value);
                  E.email && S(K => {
                    return {
                      ...K,
                      email: ""
                    };
                  });
                  M("");
                }} placeholder="seu.email@ifbaiano.edu.br" aria-invalid={!!E.email} aria-describedby={E.email ? "admin-email-error" : void 0} className={loginInputClass + "pl-9 pr-3 " + (E.email ? "border-red" : "border-[#cfe0cc]")} />
                </div>
                {E.email ? <p id="admin-email-error" className="mt-1 text-[10.5px] font-semibold text-red">
                    {E.email}
                  </p> : null}
              </div>
              <div>
                <label htmlFor="admin-password" className="block text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#40543f]">
                  Senha
                </label>
                <div className="relative mt-1.5">
                  <Lock size={15} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone" />
                  <input id="admin-password" name="password" type={I ? "text" : "password"} autoComplete="current-password" value={f} onChange={W => {
                  R(W.target.value);
                  E.password && S(K => {
                    return {
                      ...K,
                      password: ""
                    };
                  });
                  M("");
                }} placeholder="Sua senha de acesso" aria-invalid={!!E.password} aria-describedby={E.password ? "admin-password-error" : void 0} className={loginInputClass + "pl-9 pr-10 " + (E.password ? "border-red" : "border-[#cfe0cc]")} />
                  <button type="button" onClick={() => {
                  return T(W => {
                    return !W;
                  });
                }} aria-label={I ? "Ocultar senha" : "Mostrar senha"} aria-pressed={I} className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-[3px] text-stone transition-colors hover:bg-mint hover:text-jungle">
                    {I ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {E.password ? <p id="admin-password-error" className="mt-1 text-[10.5px] font-semibold text-red">
                    {E.password}
                  </p> : null}
              </div>
              <button type="submit" disabled={z} className="btn-red mt-1 w-full justify-center disabled:cursor-not-allowed disabled:opacity-60">
                {z ? <Fragment>
                    <LoaderCircle size={14} className="animate-spin" />
                    Entrando...
                  </Fragment> : <Fragment>
                    Entrar
                    <ArrowRight size={14} />
                  </Fragment>}
              </button>
            </form>
            {F ? <div role="alert" className="mt-4 flex items-start gap-2.5 rounded-[4px] border-l-4 border-red bg-[#fff1f1] p-3">
                <CircleAlert size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-red" />
                <p className="text-[11px] leading-relaxed text-[#6b1d1d]">{F}</p>
              </div> : null}
          </div>
          <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[9.5px] font-semibold uppercase tracking-[0.08em] text-stone">
            <Lock size={11} />
            Acesso restrito a administradores autorizados
          </p>
        </div>
      </main>
    </div>;
}
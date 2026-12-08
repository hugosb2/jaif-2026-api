import { AdminError } from "../components/AdminError";
import { AdminLoading } from "../components/AdminLoading";
import { AdminMobileNav } from "../components/AdminMobileNav";
import { AdminPageHeader } from "../components/AdminPageHeader";
import { AdminSidebar } from "../components/AdminSidebar";
import { Toast } from "../components/Toast";
import { AdminOverviewPanel } from "../components/admin/AdminOverviewPanel";
import { DelegationsPanel } from "../components/admin/DelegationsPanel";
import { LogsPanel } from "../components/admin/LogsPanel";
import { ResultsPanel } from "../components/admin/ResultsPanel";
import { SchedulePanel } from "../components/admin/SchedulePanel";
import { UsersPanel } from "../components/admin/UsersPanel";
import { request } from "../lib/api";
import React from "react";
// Painel administrativo: conteúdo, usuários e auditoria de atividades.
export function AdminApp() {
  const [d, v] = React.useState(null),
    [f, R] = React.useState(!0),
    [I, T] = React.useState(""),
    [E, S] = React.useState("overview"),
    [F, M] = React.useState(null);
  React.useEffect(() => {
    const _ = document.title;
    document.title = "Painel administrativo · JAIF 2026";
    const W = document.createElement("meta");
    W.name = "robots";
    W.content = "noindex, nofollow";
    document.head.appendChild(W);
    let K = !0;
    request("/auth/me")
      .then((D) => {
        K && v(D.admin);
      })
      .catch((D) => {
        K &&
          (D.status === 401
            ? window.location.replace("/login")
            : T(
                "Não foi possível conectar ao servidor da administração. Verifique se a API está em execução.",
              ));
      })
      .finally(() => {
        K && R(!1);
      });
    return () => {
      K = !1;
      document.title = _;
      W.remove();
    };
  }, []);
  React.useEffect(() => {
    if (!F) {
      return;
    }
    const _ = setTimeout(() => {
      return M(null);
    }, 4200);
    return () => {
      return clearTimeout(_);
    };
  }, [F]);
  React.useEffect(() => {
    if (d && d.role !== "admin" && (E === "users" || E === "logs")) {
      S("overview");
    }
  }, [d, E]);
  function z(_, W = "success") {
    M({
      message: _,
      tone: W,
      key: Date.now(),
    });
  }
  async function L() {
    try {
      await request("/auth/logout", {
        method: "POST",
      });
    } catch {}
    window.location.assign("/login");
  }
  return f ? (
    <AdminLoading />
  ) : I ? (
    <AdminError message={I} />
  ) : d ? (
    <div className="min-h-screen bg-wash lg:grid lg:grid-cols-[250px_1fr]">
      <AdminSidebar tab={E} onChange={S} admin={d} onLogout={L} />
      <div className="min-w-0">
        <AdminMobileNav tab={E} onChange={S} onLogout={L} admin={d} />
        <main className="mx-auto w-full max-w-[1080px] px-5 py-8 sm:px-8 lg:py-10">
          <AdminPageHeader tab={E} />
          {E === "overview" ? <AdminOverviewPanel onNavigate={S} /> : null}
          {E === "schedule" ? <SchedulePanel notify={z} /> : null}
          {E === "results" ? <ResultsPanel notify={z} /> : null}
          {E === "delegations" ? <DelegationsPanel notify={z} /> : null}
          {E === "users" && d.role === "admin" ? (
            <UsersPanel notify={z} currentUser={d} onCurrentUserChange={v} />
          ) : null}
          {E === "logs" && d.role === "admin" ? <LogsPanel /> : null}
        </main>
      </div>
      <Toast toast={F} />
    </div>
  ) : null;
}

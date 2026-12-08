import { cardStrong } from "../../data/constants";
import { request } from "../../lib/api";
import { LoaderCircle, RefreshCw, ScrollText, ShieldCheck } from "lucide-react";
import React from "react";

const FILTERS = [
  { id: "all", label: "Todas" },
  { id: "created", label: "Criações" },
  { id: "updated", label: "Alterações" },
  { id: "deleted", label: "Exclusões" },
  { id: "login", label: "Acessos" },
];

const ACTION_META = {
  created: { label: "Criação", tone: "bg-mint text-jungle" },
  updated: { label: "Alteração", tone: "bg-gold/20 text-gold-ink" },
  deleted: { label: "Exclusão", tone: "bg-[#fff1f1] text-red" },
  login: { label: "Acesso", tone: "bg-[#e8f6e5] text-field" },
};

const ENTITY_LABELS = {
  match: "Partida",
  campus: "Delegação",
  standing: "Quadro de medalhas",
  podium: "Pódio",
  session: "Sessão",
};

function initials(name) {
  const parts = String(name || "Editor").trim().split(/\s+/).filter(Boolean);
  return (parts.slice(0, 2).map((part) => part[0]).join("") || "E").toUpperCase();
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(date);
}

export function LogsPanel() {
  const [logs, setLogs] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState("");
  const [filter, setFilter] = React.useState("all");
  const [reloadKey, setReloadKey] = React.useState(0);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");
    request("/admin/logs?limit=100")
      .then((data) => {
        if (active) setLogs(Array.isArray(data.logs) ? data.logs : []);
      })
      .catch((error) => {
        if (active) setLoadError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const counts = React.useMemo(() => {
    const result = { all: logs.length };
    FILTERS.forEach((item) => {
      if (item.id !== "all") result[item.id] = 0;
    });
    logs.forEach((log) => {
      if (Object.prototype.hasOwnProperty.call(result, log.action)) {
        result[log.action] += 1;
      }
    });
    return result;
  }, [logs]);

  const visible = filter === "all" ? logs : logs.filter((log) => log.action === filter);
  const countLabel =
    filter === "all"
      ? logs.length + (logs.length === 1 ? " registro" : " registros")
      : visible.length + " de " + logs.length + " registros";

  return (
    <section aria-label="Logs de atividade dos editores">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-2xl">
          <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-field">Auditoria</p>
          <h2 className="mt-1 text-[18px] font-extrabold tracking-[-0.01em] text-jungle">Atividade dos editores</h2>
          <p className="mt-1 text-[11px] leading-relaxed text-stone">
            Acessos e alterações feitas por usuários com perfil Editor. O histórico é somente leitura.
          </p>
        </div>
        <button type="button" onClick={() => setReloadKey((value) => value + 1)} disabled={loading} aria-label="Atualizar registros" className="inline-flex w-full items-center justify-center gap-1.5 rounded-[4px] border border-[#cfe0cc] bg-white px-3 py-2 text-[9px] font-extrabold uppercase tracking-[0.08em] text-field transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
          <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
          Atualizar
        </button>
      </div>

      {loadError ? (
        <div className="mt-4 rounded-[5px] border-l-4 border-red bg-white p-4 shadow-soft">
          <p className="text-[11px] font-bold text-red">Não foi possível carregar os logs.</p>
          <p className="mt-1 text-[10.5px] text-stone">{loadError}</p>
          <button type="button" onClick={() => setReloadKey((value) => value + 1)} className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-field hover:text-jungle">
            <RefreshCw size={12} /> Tentar novamente
          </button>
        </div>
      ) : (
        <div className={cardStrong + " mt-4 overflow-hidden"}>
          <div className="border-b border-mint px-4 py-3">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar registros">
              {FILTERS.map((item) => {
                const selected = filter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFilter(item.id)}
                    aria-pressed={selected}
                    className={"inline-flex items-center gap-1.5 rounded-[3px] border px-2.5 py-1.5 text-[8.5px] font-extrabold uppercase tracking-[0.08em] transition-colors " + (selected ? "border-field bg-jungle text-white" : "border-[#dce8d7] bg-white text-stone hover:border-field hover:text-jungle")}
                  >
                    {item.label}
                    <span className={"rounded-[3px] px-1 text-[8px] " + (selected ? "bg-white text-jungle" : "bg-wash text-stone")}>{counts[item.id]}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-jungle">Registros recentes</p>
              <span className="text-[9px] text-stone">{countLabel}</span>
            </div>
          </div>

          {loading && logs.length === 0 ? (
            <div className="flex items-center justify-center py-14">
              <LoaderCircle size={20} className="animate-spin text-field" />
            </div>
          ) : visible.length === 0 ? (
            <div className="p-8 text-center">
              <ScrollText size={24} className="mx-auto text-field" />
              <p className="mt-2 text-[13px] font-extrabold text-jungle">
                {logs.length === 0 ? "Nenhuma atividade registrada" : "Nenhum registro neste filtro"}
              </p>
              <p className="mt-1 text-[10.5px] text-stone">
                {logs.length === 0 ? "Quando um editor entrar ou alterar dados, os registros aparecerão aqui." : "Escolha outra categoria para ver as atividades."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-mint">
              {visible.map((log) => {
                const meta = ACTION_META[log.action] || { label: log.action || "Registro", tone: "bg-wash text-stone" };
                return (
                  <article key={log.id} className="flex items-start gap-3 px-4 py-3.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mint text-[9.5px] font-extrabold text-jungle">
                      {initials(log.userName)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={"inline-flex rounded-[3px] px-2 py-1 text-[8px] font-extrabold uppercase tracking-[0.06em] " + meta.tone}>
                          {meta.label}
                        </span>
                        <time dateTime={log.createdAt} className="text-[9px] text-stone">{formatDate(log.createdAt)}</time>
                      </div>
                      <p className="mt-1.5 text-[12px] font-bold leading-snug text-jungle">{log.summary}</p>
                      <p className="mt-1 truncate text-[9.5px] text-stone">
                        {log.userName} · {log.userEmail}
                      </p>
                      <p className="mt-1 text-[8.5px] font-extrabold uppercase tracking-[0.08em] text-field">
                        {ENTITY_LABELS[log.entity] || log.entity}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="mt-4 flex items-start gap-2 rounded-[4px] border border-mint bg-[#fbfff9] p-3">
        <ShieldCheck size={14} className="mt-0.5 shrink-0 text-field" />
        <p className="text-[9.5px] leading-relaxed text-stone">
          O histórico é somente leitura. Ações de administradores não são exibidas; apenas atividades de usuários com perfil Editor.
        </p>
      </div>
    </section>
  );
}

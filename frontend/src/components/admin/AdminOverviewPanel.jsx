import { cardSoft } from "../../data/constants";
import { request } from "../../lib/api";
import { MatchStatusBadge } from "../MatchStatusBadge";
import { ArrowUpRight, CalendarDays as CalendarDaysIcon, Clock, LoaderCircle, Medal as MedalIcon, Plus, RefreshCw, Trophy as TrophyIcon, Users as UsersIcon } from "lucide-react";
import React from "react";
export function AdminOverviewPanel({
  onNavigate: d
}) {
  const [v, f] = React.useState(null),
    [R, I] = React.useState(!0),
    [T, E] = React.useState(""),
    [S, F] = React.useState(0);
  if (React.useEffect(() => {
    let _ = !0;
    I(!0);
    E("");
    request("/admin/summary").then(W => {
      _ && f(W);
    }).catch(W => {
      _ && E(W.message);
    }).finally(() => {
      _ && I(!1);
    });
    return () => {
      _ = !1;
    };
  }, [S]), R) {
    return <div className="flex items-center justify-center rounded-[5px] bg-white py-20 shadow-soft">
        <LoaderCircle size={20} className="animate-spin text-field" />
      </div>;
  }
  if (T) {
    return <div className="rounded-[5px] border-l-4 border-red bg-white p-5 shadow-soft">
        <p className="text-[12px] font-bold text-red">Não foi possível carregar os dados.</p>
        <p className="mt-1 text-[11px] text-stone">{T}</p>
        <button type="button" onClick={() => {
        return F(_ => {
          return _ + 1;
        });
      }} className="btn-ocean mt-4">
          <RefreshCw size={13} />
          Tentar novamente
        </button>
      </div>;
  }
  const M = v.summary,
    z = v.recentMatches,
    L = [{
      label: "Partidas cadastradas",
      value: M.matches,
      hint: "na programação",
      icon: CalendarDaysIcon
    }, {
      label: "Campi cadastrados",
      value: M.campuses,
      hint: "delegações no sistema",
      icon: UsersIcon
    }, {
      label: "Medalhas distribuídas",
      value: M.medals,
      hint: "ouro, prata e bronze",
      icon: MedalIcon
    }, {
      label: "Pódios registrados",
      value: M.podiums,
      hint: "posições preenchidas",
      icon: TrophyIcon
    }];
  return <div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {L.map((_, __i) => {
        const W = _.icon;
        return <div key={__i} className="rounded-[5px] bg-white p-4 shadow-soft">
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-[4px] bg-mint text-jungle">
                  <W size={16} />
                </span>
                <span className="text-[8px] font-extrabold uppercase tracking-[0.12em] text-stone">
                  JAIF 2026
                </span>
              </div>
              <p className="mt-3 text-[27px] font-extrabold leading-none text-jungle">{_.value}</p>
              <p className="mt-1.5 text-[10.5px] font-extrabold text-[#40543f]">{_.label}</p>
              <p className="mt-0.5 text-[9.5px] text-stone">{_.hint}</p>
            </div>;
      })}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className={cardSoft + " p-5"}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-field">
                Programação
              </p>
              <h2 className="mt-1 text-[16px] font-extrabold text-jungle">
                Últimas partidas cadastradas
              </h2>
            </div>
            <button type="button" onClick={() => {
            return d("schedule");
          }} className="text-[9px] font-extrabold uppercase tracking-[0.1em] text-field hover:text-jungle">
              Gerenciar
            </button>
          </div>
          {z.length === 0 ? <div className="mt-4 rounded-[4px] border border-dashed border-[#cfe0cc] bg-[#fbfff9] px-4 py-5 text-center">
              <Clock size={18} className="mx-auto text-field" />
              <p className="mt-2 text-[11.5px] font-bold text-jungle">Nenhuma partida cadastrada</p>
              <p className="mt-1 text-[10.5px] text-stone">
                Comece pela programação para publicar os jogos.
              </p>
              <button type="button" onClick={() => {
            return d("schedule");
          }} className="btn-red mt-3">
                <Plus size={13} />
                Cadastrar partida
              </button>
            </div> : <ul className="mt-3 divide-y divide-mint">
              {z.map((_, __i) => {
            return <li key={__i} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
                    <span className="text-[11px] font-extrabold text-jungle">{_.day}</span>
                    <span className="text-[10px] text-stone">{_.time}</span>
                    <span className="min-w-0 flex-1 truncate text-[11.5px] font-semibold text-[#40543f]">
                      {_.teamA} × {_.teamB}
                    </span>
                    <MatchStatusBadge status={_.status} />
                  </li>;
          })}
            </ul>}
        </div>
        <div className={cardSoft + " p-5"}>
          <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-field">
            Atalhos
          </p>
          <h2 className="mt-1 text-[16px] font-extrabold text-jungle">O que deseja atualizar?</h2>
          <div className="mt-4 space-y-2">
            {[{
            id: "schedule",
            label: "Cadastrar partidas",
            text: "Horários, confrontos e locais",
            icon: CalendarDaysIcon
          }, {
            id: "results",
            label: "Atualizar resultados",
            text: "Medalhas e pódios por modalidade",
            icon: TrophyIcon
          }, {
            id: "delegations",
            label: "Gerenciar delegações",
            text: "Campi e situação de participação",
            icon: UsersIcon
          }].map((_, __i) => {
            const W = _.icon;
            return <button key={__i} type="button" onClick={() => {
              return d(_.id);
            }} className="flex w-full items-center gap-3 rounded-[4px] border border-[#e0ecdc] bg-[#fbfff9] p-3 text-left transition-colors hover:border-field hover:bg-white">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] bg-mint text-jungle">
                    <W size={15} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-extrabold text-jungle">{_.label}</span>
                    <span className="block text-[9.5px] text-stone">{_.text}</span>
                  </span>
                  <ArrowUpRight size={13} className="shrink-0 text-stone" />
                </button>;
          })}
          </div>
        </div>
      </div>
      <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-[5px] border-l-4 border-gold bg-white p-5 shadow-soft sm:flex-row sm:items-center">
        <div>
          <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-field">
            Publicação automática
          </p>
          <p className="mt-1 max-w-xl text-[12px] leading-relaxed text-[#40543f]">
            Tudo o que você salvar aqui é refletido na Central dos Jogos. Revise os dados antes de
            divulgar a programação e os resultados.
          </p>
        </div>
        <a href="/" target="_blank" rel="noreferrer" className="btn-ocean w-full shrink-0 justify-center sm:w-auto">
          Abrir site
          <ArrowUpRight size={13} />
        </a>
      </div>
    </div>;
}
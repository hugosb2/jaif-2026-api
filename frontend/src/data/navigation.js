import {
  CalendarDays as CalendarDaysIcon,
  LayoutDashboard as LayoutDashboardIcon,
  Medal as MedalIcon,
  Sparkles as SparklesIcon,
  ScrollText as ScrollTextIcon,
  Trophy as TrophyIcon,
  UserCog as UserCogIcon,
  Users as UsersIcon,
} from "lucide-react";
export const SITE_TABS = [
  {
    id: "visao",
    label: "Início",
  },
  {
    id: "programacao",
    label: "Programação",
  },
  {
    id: "mapa",
    label: "Mapa",
  },
  {
    id: "resultados",
    label: "Resultados",
  },
  {
    id: "modalidades",
    label: "Modalidades",
  },
  {
    id: "delegacoes",
    label: "Delegações",
  },
];
export const SITE_HIGHLIGHT_ICONS = [CalendarDaysIcon, MedalIcon, TrophyIcon, UsersIcon];
export const SITE_HIGHLIGHT_FEATURE_ICONS = [TrophyIcon, UsersIcon, SparklesIcon, MedalIcon];
export const SCHEDULE_DAY_TABS = [
  {
    tab: "programacao",
    title: "Programação",
    hint: "Dias, horários e confrontos",
  },
  {
    tab: "resultados",
    title: "Resultados",
    hint: "Pódios e quadro de medalhas",
  },
  {
    tab: "modalidades",
    title: "Modalidades",
    hint: "Regras e formato de cada prova",
  },
];
export const ADMIN_TABS = [
  {
    id: "overview",
    label: "Visão geral",
    icon: LayoutDashboardIcon,
    group: "primary",
  },
  {
    id: "schedule",
    label: "Programação",
    icon: CalendarDaysIcon,
    group: "primary",
  },
  {
    id: "results",
    label: "Resultados",
    icon: TrophyIcon,
    group: "primary",
  },
  {
    id: "delegations",
    label: "Delegações",
    icon: UsersIcon,
    group: "more",
  },
  {
    id: "users",
    label: "Usuários",
    icon: UserCogIcon,
    group: "more",
    adminOnly: true,
  },
  {
    id: "logs",
    label: "Logs",
    icon: ScrollTextIcon,
    group: "more",
    adminOnly: true,
  },
];
export const ADMIN_PRIMARY_TABS = ADMIN_TABS.filter((tab) => tab.group === "primary");
export const ADMIN_MORE_TABS = ADMIN_TABS.filter((tab) => tab.group === "more");
export const ADMIN_PAGE_META = {
  overview: {
    eyebrow: "Painel administrativo",
    title: "Visão geral",
    description:
      "Acompanhe os dados publicados e acesse rapidamente cada área de cadastro da Central dos Jogos.",
  },
  schedule: {
    eyebrow: "Cadastro",
    title: "Programação",
    description:
      "Cadastre partidas, horários, confrontos e locais. As partidas aparecem na página de programação assim que salvas.",
  },
  results: {
    eyebrow: "Cadastro",
    title: "Resultados",
    description:
      "Atualize o quadro de medalhas, registre os pódios e lance os placares das partidas.",
  },
  delegations: {
    eyebrow: "Cadastro",
    title: "Delegações",
    description:
      "Gerencie os campi participantes, a situação de cada delegação e os registros vinculados.",
  },
  users: {
    eyebrow: "Administração",
    title: "Usuários",
    description:
      "Cadastre as pessoas que podem atualizar os dados e defina quem tem acesso administrativo ao painel.",
  },
  logs: {
    eyebrow: "Administração",
    title: "Logs de atividade",
    description:
      "Acompanhe os acessos e as alterações feitas pelos usuários editores no painel.",
  },
};
export const SCHEDULE_DAYS = [
  {
    id: "09/12",
    label: "Qua · 09/12",
    long: "Quarta-feira, 9 de dezembro de 2026",
  },
  {
    id: "10/12",
    label: "Qui · 10/12",
    long: "Quinta-feira, 10 de dezembro de 2026",
  },
  {
    id: "11/12",
    label: "Sex · 11/12",
    long: "Sexta-feira, 11 de dezembro de 2026",
  },
];

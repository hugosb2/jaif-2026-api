import {
  CalendarDays as CalendarDaysIcon,
  LayoutDashboard as LayoutDashboardIcon,
  Medal as MedalIcon,
  Sparkles as SparklesIcon,
  Trophy as TrophyIcon,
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
    hint: "Sete disputas em cena",
  },
];
export const ADMIN_TABS = [
  {
    id: "overview",
    label: "Visão geral",
    icon: LayoutDashboardIcon,
  },
  {
    id: "schedule",
    label: "Programação",
    icon: CalendarDaysIcon,
  },
  {
    id: "results",
    label: "Resultados",
    icon: TrophyIcon,
  },
  {
    id: "delegations",
    label: "Delegações",
    icon: UsersIcon,
  },
];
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
      "Atualize o quadro de medalhas por campus e registre os pódios de cada modalidade.",
  },
  delegations: {
    eyebrow: "Cadastro",
    title: "Delegações",
    description:
      "Gerencie os campi participantes, a situação de cada delegação e os registros vinculados.",
  },
};
export const SCHEDULE_DAYS = [
  {
    id: "09/11",
    label: "Seg · 09/11",
    long: "Segunda-feira, 9 de novembro de 2026",
  },
  {
    id: "10/11",
    label: "Ter · 10/11",
    long: "Terça-feira, 10 de novembro de 2026",
  },
  {
    id: "11/11",
    label: "Qua · 11/11",
    long: "Quarta-feira, 11 de novembro de 2026",
  },
];

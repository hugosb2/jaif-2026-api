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
    hint: "Oito modalidades em cena",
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

export const OFFICIAL_SITE = {
  source: "https://ifbaiano.edu.br/",
};
export const BROADCAST = {
  url: "https://placar.vupi.us/",
  label: "placar.vupi.us",
};
export const STATS = [
  {
    value: "3",
    label: "dias de jogos",
  },
  {
    value: "8",
    label: "modalidades",
  },
  {
    value: "10",
    label: "provas previstas",
  },
  {
    value: "12",
    label: "campi participantes",
  },
];
export const HIGHLIGHTS = [
  {
    title: "Esporte",
    text: "Quadra, areia e tabuleiro: esportes coletivos e individuais disputados em alto nível.",
  },
  {
    title: "Integração",
    text: "Estudantes de toda a Bahia convivendo e competindo juntos ao longo dos jogos.",
  },
  {
    title: "Protagonismo",
    text: "Jogos organizados por e para os estudantes, da preparação à premiação.",
  },
  {
    title: "Reconhecimento",
    text: "Medalhas por prova e troféu de campeão geral para o campus com melhor campanha.",
  },
];
export const MODALITIES = [
  {
    name: "Futsal",
    gender: "Masculino e Feminino",
    type: "Coletiva",
    venue: "Local a definir",
    image: "/modalidades/futsal.webp",
    description:
      "Dois tempos de 15 minutos, com cinco jogadores em quadra e até nove atletas por delegação. Provas masculina e feminina; semifinais e finais empatadas vão para os pênaltis.",
  },
  {
    name: "Baleado",
    gender: "Misto",
    type: "Coletiva",
    venue: "Local a definir",
    image: "/modalidades/baleado.webp",
    description:
      "Jogo de equipe em três sets de 10 minutos, com 10 titulares em quadra — cinco do gênero masculino e cinco do feminino — e até dois reservas. Prova mista nesta edição.",
  },
  {
    name: "Vôlei de Quadra",
    gender: "Misto",
    type: "Coletiva",
    venue: "Local a definir",
    image: "/modalidades/volei-quadra.webp",
    description:
      "Seis jogadores por equipe, em melhor de três sets (25, 25 e 15 pontos). Prova mista nesta edição, com até 11 atletas por delegação.",
  },
  {
    name: "Basquete 3x3",
    gender: "Masculino",
    type: "Coletiva",
    venue: "Local a definir",
    image: "/modalidades/basquete-3x3.webp",
    description:
      "Disputado em meia quadra, com três atletas em quadra e até quatro inscritos por delegação. A partida dura 10 minutos corridos ou termina ao alcançar 21 pontos. Prova masculina.",
  },
  {
    name: "Vôlei de Areia",
    gender: "Masculino e Feminino",
    type: "Dupla",
    venue: "Local a definir",
    image: "/modalidades/volei-praia.webp",
    description:
      "Duplas em quadra de areia, em melhor de três sets (21 e 15 pontos). Provas masculina e feminina, com até três atletas por delegação.",
  },
  {
    name: "Futevôlei",
    gender: "Masculino",
    type: "Dupla",
    venue: "Local a definir",
    image: "/modalidades/futvolei.webp",
    description:
      "Duplas em quadra de areia, com dois titulares e até um reserva. Partidas em melhor de três sets (18 e 15 pontos). Prova masculina.",
  },
  {
    name: "Dominó",
    gender: "Misto",
    type: "Dupla",
    venue: "Local a definir",
    image: "/modalidades/domino.webp",
    description:
      "Disputa em duplas, em sistema de eliminatória, com melhor de três rodadas de 15 minutos. Prova mista nesta edição.",
  },
  {
    name: "Xadrez",
    gender: "Misto",
    type: "Individual",
    venue: "Local a definir",
    image: "/modalidades/xadrez.webp",
    description:
      "Partidas individuais na modalidade convencional, seguindo as regras oficiais da FIDE. Prova mista nesta edição.",
  },
];
export const VENUES = [
  {
    name: "Campus Itapetinga",
    note: "Sede da edição 2026",
  },
  {
    name: "9 de dezembro",
    note: "Abertura e primeiras disputas",
  },
  {
    name: "10 de dezembro",
    note: "Rodada completa de disputas",
  },
  {
    name: "11 de dezembro",
    note: "Finais e premiação",
  },
  {
    name: "Arenas da cidade",
    note: "Locais a divulgar",
  },
];
export const DAYS = ["09/12", "10/12", "11/12"];
export const DAY_LABELS = {
  "09/12": "9 de dezembro",
  "10/12": "10 de dezembro",
  "11/12": "11 de dezembro",
};
export const INITIAL_MATCHES = {
  "09/12": [],
  "10/12": [],
  "11/12": [],
};
export const CAMPUS_NAMES = [
  "Alagoinhas",
  "Bom Jesus da Lapa",
  "Catu",
  "Governador Mangabeira",
  "Guanambi",
  "Itapetinga",
  "Santa Inês",
  "Senhor do Bonfim",
  "Serrinha",
  "Teixeira de Freitas",
  "Uruçuca",
  "Valença"
];

export const MATCH_STATUS = {
  scheduled: {
    label: "Agendada",
    className: "bg-mint text-jungle",
  },
  live: {
    label: "Em andamento",
    className: "bg-[#fdecec] text-red",
  },
  finished: {
    label: "Encerrada",
    className: "bg-[#eef1ec] text-stone",
  },
  cancelled: {
    label: "Cancelada",
    className: "bg-[#fdecec] text-red",
  },
};
export const CAMPUS_STATUS = {
  pending: {
    label: "A confirmar",
    className: "bg-gold/20 text-gold-ink",
  },
  confirmed: {
    label: "Confirmada",
    className: "bg-mint text-jungle",
  },
  inactive: {
    label: "Não participa",
    className: "bg-[#eef1ec] text-stone",
  },
};
export const inputClass =
  "h-10 w-full rounded-[4px] border border-[#cfe0cc] bg-[#fbfff9] px-3 text-[12px] font-medium text-ink outline-none transition-colors placeholder:text-stone/60 focus:border-field focus:ring-2 focus:ring-field/15 disabled:cursor-not-allowed disabled:bg-[#f3f6f1] disabled:text-stone/60";
export const labelClass =
  "mb-1 block text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#40543f]";
export const cardSoft = "rounded-[5px] bg-white shadow-soft";
export const cardStrong = "rounded-[5px] bg-white shadow-card";
export const loginInputClass =
  "h-11 w-full rounded-[4px] border bg-[#fbfff9] text-[12.5px] font-medium text-ink outline-none transition-colors placeholder:text-stone/60 focus:border-field focus:ring-2 focus:ring-field/15 ";

export const OFFICIAL_SITE = {
  source: "https://ifbaiano.edu.br/",
};
export const STATS = [
  {
    value: "3",
    label: "dias de jogos",
  },
  {
    value: "7",
    label: "modalidades",
  },
  {
    value: "8",
    label: "provas previstas",
  },
  {
    value: "18",
    label: "campi do Instituto",
  },
];
export const HIGHLIGHTS = [
  {
    title: "Esporte",
    text: "Futsal, futvôlei, baleado, vôlei de praia, vôlei de quadra, xadrez e dominó.",
  },
  {
    title: "Integração",
    text: "Dezoito campi reunidos em três dias de convivência entre estudantes de toda a Bahia.",
  },
  {
    title: "Protagonismo",
    text: "Jogos organizados por e para os estudantes, com protagonismo acadêmico em cada disputa.",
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
      "Disputado em quadra, em dois tempos, com cinco jogadores de cada lado. Em 2026, o futsal terá provas masculina e feminina.",
  },
  {
    name: "Futvôlei",
    gender: "Masculino",
    type: "Coletiva",
    venue: "Local a definir",
    image: "/modalidades/futvolei.webp",
    description:
      "Variante do vôlei jogada com os pés e a cabeça, em quadra com rede. Prova masculina nesta edição.",
  },
  {
    name: "Baleado",
    gender: "Feminino",
    type: "Coletiva",
    venue: "Local a definir",
    image: "/modalidades/baleado.webp",
    description:
      "Jogo de equipe em que os pontos acontecem ao acertar a bola nos adversários. Prova feminina nesta edição.",
  },
  {
    name: "Vôlei de Praia",
    gender: "Masculino",
    type: "Coletiva",
    venue: "Local a definir",
    image: "/modalidades/volei-praia.webp",
    description:
      "Duplas em quadra de areia, disputadas em melhor de três sets. Prova masculina nesta edição.",
  },
  {
    name: "Vôlei de Quadra",
    gender: "Misto",
    type: "Coletiva",
    venue: "Local a definir",
    image: "/modalidades/volei-quadra.webp",
    description:
      "Seis jogadores por equipe e sets de 25 pontos, em quadra coberta. Prova mista nesta edição.",
  },
  {
    name: "Xadrez",
    gender: "Misto",
    type: "Individual",
    venue: "Local a definir",
    image: "/modalidades/xadrez.webp",
    description:
      "Partidas individuais com tempo controlado. Os confrontos serão definidos por sorteio no local da competição.",
  },
  {
    name: "Dominó",
    gender: "Misto",
    type: "Individual",
    venue: "Local a definir",
    image: "/modalidades/domino.webp",
    description:
      "Disputa individual em duplas de adversários, com peças sorteadas a cada rodada. Prova mista nesta edição.",
  },
];
export const VENUES = [
  {
    name: "Campus Itapetinga",
    note: "Sede da edição 2026",
  },
  {
    name: "9 de novembro",
    note: "Abertura e primeiras disputas",
  },
  {
    name: "10 de novembro",
    note: "Rodada completa de disputas",
  },
  {
    name: "11 de novembro",
    note: "Finais e premiação",
  },
  {
    name: "Arenas da cidade",
    note: "Locais a divulgar",
  },
];
export const DAYS = ["09/11", "10/11", "11/11"];
export const DAY_LABELS = {
  "09/11": "9 de novembro",
  "10/11": "10 de novembro",
  "11/11": "11 de novembro",
};
export const INITIAL_MATCHES = {
  "09/11": [],
  "10/11": [],
  "11/11": [],
};
export const CAMPUS_NAMES = [
  "Alagoinhas",
  "Bom Jesus da Lapa",
  "Catu",
  "Governador Mangabeira",
  "Guanambi",
  "Itaberaba",
  "Itapetinga",
  "Remanso",
  "Ribeira do Pombal",
  "Ruy Barbosa",
  "Santa Inês",
  "Santo Estêvão",
  "Senhor do Bonfim",
  "Serrinha",
  "Teixeira de Freitas",
  "Uruçuca",
  "Valença",
  "Xique-Xique",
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

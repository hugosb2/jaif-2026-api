// Programação oficial do JAIF 2026 — espelha a tabela publicada em
// https://jaif2026.netlify.app/ (dias 10/12 e 11/12 de 2026).
//
// Fonte única de verdade para o banco local: use `npm run db:official` para
// reaplicar esta grade ao SQLite. Ao mudar a tabela no site oficial, atualize
// esta lista e rode o comando de novo.
//
// Conferida tambem contra o PDF "Tabela de Jogos - JAIF 2026" gerado pelo
// proprio site (atualizado em 08/12/2026), que numera os jogos por modalidade
// e define os confrontos eliminatórios (ex.: "Vencedor Jg 10", "1º Geral").

export const OFFICIAL_DAYS = [
  { id: "10/12", date: "2026-12-10", label: "Qui · 10/12", long: "Quinta-feira, 10 de dezembro de 2026" },
  { id: "11/12", date: "2026-12-11", label: "Sex · 11/12", long: "Sexta-feira, 11 de dezembro de 2026" },
];

export const OFFICIAL_VENUES = {
  gin: "Ginásio Poliesportivo de Itapetinga",
  csu: "Centro Social Urbano (CSU)",
  lago: "Praça da Lagoa",
  campus: "IF Baiano - Campus Itapetinga",
  dutra: "Colégio Estadual Alfredo Dutra",
};

export const OFFICIAL_MATCHES = [
  {
    day: "10/12", time: "07:30", sport: "Baleado Misto",
    phase: "Chave A · 1ª rodada", teamA: "Santa Inês", teamB: "Uruçuca",
    venue: "IF Baiano - Campus Itapetinga",
  },
  {
    day: "10/12", time: "07:30", sport: "Futevôlei",
    phase: "Chave A · 1ª rodada", teamA: "Uruçuca", teamB: "Senhor do Bonfim",
    venue: "Praça da Lagoa",
  },
  {
    day: "10/12", time: "07:30", sport: "Vôlei de Praia Feminino",
    phase: "Chave A · 1ª rodada", teamA: "Itapetinga", teamB: "Santa Inês",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "07:30", sport: "Vôlei de Praia Masculino",
    phase: "Chave A · 1ª rodada", teamA: "Itapetinga", teamB: "Guanambi",
    venue: "Praça da Lagoa",
  },
  {
    day: "10/12", time: "08:00", sport: "Baleado Misto",
    phase: "Chave B · 1ª rodada", teamA: "Valença", teamB: "Bom Jesus da Lapa",
    venue: "IF Baiano - Campus Itapetinga",
  },
  {
    day: "10/12", time: "08:00", sport: "Futevôlei",
    phase: "Chave A · 1ª rodada", teamA: "Teixeira de Freitas", teamB: "Catu",
    venue: "Praça da Lagoa",
  },
  {
    day: "10/12", time: "08:00", sport: "Futsal Masculino",
    phase: "Chave A · 1ª rodada", teamA: "Guanambi", teamB: "Itapetinga",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "08:10", sport: "Vôlei de Praia Feminino",
    phase: "Chave A · 1ª rodada", teamA: "Teixeira de Freitas", teamB: "Catu",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "08:10", sport: "Vôlei de Praia Masculino",
    phase: "Chave B · 1ª rodada", teamA: "Uruçuca", teamB: "Santa Inês",
    venue: "Praça da Lagoa",
  },
  {
    day: "10/12", time: "08:30", sport: "Baleado Misto",
    phase: "Chave C · 1ª rodada", teamA: "Teixeira de Freitas", teamB: "Catu",
    venue: "IF Baiano - Campus Itapetinga",
  },
  {
    day: "10/12", time: "08:30", sport: "Futevôlei",
    phase: "Chave B · 1ª rodada", teamA: "Bom Jesus da Lapa", teamB: "Serrinha",
    venue: "Praça da Lagoa",
  },
  {
    day: "10/12", time: "08:40", sport: "Futsal Masculino",
    phase: "Chave B · 1ª rodada", teamA: "Bom Jesus da Lapa", teamB: "Uruçuca",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "08:50", sport: "Vôlei de Praia Feminino",
    phase: "Chave B · 1ª rodada", teamA: "Bom Jesus da Lapa", teamB: "Guanambi",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "08:50", sport: "Vôlei de Praia Masculino",
    phase: "Chave C · 1ª rodada", teamA: "Teixeira de Freitas", teamB: "Valença",
    venue: "Praça da Lagoa",
  },
  {
    day: "10/12", time: "08:50", sport: "Vôlei de Quadra Misto",
    phase: "Chave A · 1ª rodada", teamA: "Uruçuca", teamB: "Santa Inês",
    venue: "Centro Social Urbano (CSU)",
  },
  {
    day: "10/12", time: "09:00", sport: "Futevôlei",
    phase: "Chave B · 1ª rodada", teamA: "Guanambi", teamB: "Santa Inês",
    venue: "Praça da Lagoa",
  },
  {
    day: "10/12", time: "09:20", sport: "Futsal Masculino",
    phase: "Chave C · 1ª rodada", teamA: "Senhor do Bonfim", teamB: "Alagoinhas",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "09:30", sport: "Basquete 3x3 Masculino",
    phase: "Chave A · 1ª rodada", teamA: "Valença", teamB: "Catu",
    venue: "Colégio Estadual Alfredo Dutra",
  },
  {
    day: "10/12", time: "09:30", sport: "Futevôlei",
    phase: "Chave A · 2ª rodada", teamA: "Uruçuca", teamB: "Catu",
    venue: "Praça da Lagoa",
  },
  {
    day: "10/12", time: "09:30", sport: "Vôlei de Praia Feminino",
    phase: "Chave B · 1ª rodada", teamA: "Uruçuca", teamB: "Governador Mangabeira",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "09:30", sport: "Vôlei de Quadra Misto",
    phase: "Chave B · 1ª rodada", teamA: "Senhor do Bonfim", teamB: "Serrinha",
    venue: "Centro Social Urbano (CSU)",
  },
  {
    day: "10/12", time: "09:50", sport: "Basquete 3x3 Masculino",
    phase: "Chave B · 1ª rodada", teamA: "Bom Jesus da Lapa", teamB: "Guanambi",
    venue: "Colégio Estadual Alfredo Dutra",
  },
  {
    day: "10/12", time: "10:00", sport: "Futevôlei",
    phase: "Chave A · 2ª rodada", teamA: "Senhor do Bonfim", teamB: "Teixeira de Freitas",
    venue: "Praça da Lagoa",
  },
  {
    day: "10/12", time: "10:00", sport: "Futsal Feminino",
    phase: "Chave Única · 1ª rodada", teamA: "Bom Jesus da Lapa", teamB: "Santa Inês",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "10:10", sport: "Basquete 3x3 Masculino",
    phase: "Chave A · 2ª rodada", teamA: "Perdedor Jg 01", teamB: "Senhor do Bonfim",
    venue: "Colégio Estadual Alfredo Dutra",
  },
  {
    day: "10/12", time: "10:10", sport: "Vôlei de Quadra Misto",
    phase: "Chave C · 1ª rodada", teamA: "Guanambi", teamB: "Itapetinga",
    venue: "Centro Social Urbano (CSU)",
  },
  {
    day: "10/12", time: "10:30", sport: "Basquete 3x3 Masculino",
    phase: "Chave B · 2ª rodada", teamA: "Perdedor Jg 02", teamB: "Uruçuca",
    venue: "Colégio Estadual Alfredo Dutra",
  },
  {
    day: "10/12", time: "10:40", sport: "Futsal Feminino",
    phase: "Chave Única · 1ª rodada", teamA: "Itapetinga", teamB: "Guanambi",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "10:50", sport: "Basquete 3x3 Masculino",
    phase: "Chave A · 3ª rodada", teamA: "Vencedor Jg 01", teamB: "Senhor do Bonfim",
    venue: "Colégio Estadual Alfredo Dutra",
  },
  {
    day: "10/12", time: "11:10", sport: "Basquete 3x3 Masculino",
    phase: "Chave B · 3ª rodada", teamA: "Vencedor Jg 02", teamB: "Uruçuca",
    venue: "Colégio Estadual Alfredo Dutra",
  },
  {
    day: "10/12", time: "13:00", sport: "Baleado Misto",
    phase: "Chave A · 2ª rodada", teamA: "Perdedor Jg 01", teamB: "Serrinha",
    venue: "IF Baiano - Campus Itapetinga",
  },
  {
    day: "10/12", time: "13:30", sport: "Baleado Misto",
    phase: "Chave B · 2ª rodada", teamA: "Perdedor Jg 02", teamB: "Alagoinhas",
    venue: "IF Baiano - Campus Itapetinga",
  },
  {
    day: "10/12", time: "13:30", sport: "Futsal Masculino",
    phase: "Chave A · 2ª rodada", teamA: "Perdedor Jg 01", teamB: "Catu",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "13:30", sport: "Vôlei de Quadra Misto",
    phase: "Chave A · 2ª rodada", teamA: "Perdedor Jg 01", teamB: "Teixeira de Freitas",
    venue: "Centro Social Urbano (CSU)",
  },
  {
    day: "10/12", time: "14:00", sport: "Baleado Misto",
    phase: "Chave C · 2ª rodada", teamA: "Perdedor Jg 03", teamB: "Itapetinga",
    venue: "IF Baiano - Campus Itapetinga",
  },
  {
    day: "10/12", time: "14:10", sport: "Futsal Masculino",
    phase: "Chave B · 2ª rodada", teamA: "Perdedor Jg 02", teamB: "Santa Inês",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "14:10", sport: "Vôlei de Quadra Misto",
    phase: "Chave B · 2ª rodada", teamA: "Perdedor Jg 02", teamB: "Catu",
    venue: "Centro Social Urbano (CSU)",
  },
  {
    day: "10/12", time: "14:30", sport: "Baleado Misto",
    phase: "Chave B · 3ª rodada", teamA: "Vencedor Jg 02", teamB: "Alagoinhas",
    venue: "IF Baiano - Campus Itapetinga",
  },
  {
    day: "10/12", time: "14:40", sport: "Futsal Feminino",
    phase: "Chave Única · 2ª rodada", teamA: "Bom Jesus da Lapa", teamB: "Guanambi",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "14:50", sport: "Futsal Masculino",
    phase: "Chave C · 2ª rodada", teamA: "Perdedor Jg 03", teamB: "Teixeira de Freitas",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "14:50", sport: "Vôlei de Quadra Misto",
    phase: "Chave C · 2ª rodada", teamA: "Perdedor Jg 03", teamB: "Bom Jesus da Lapa",
    venue: "Centro Social Urbano (CSU)",
  },
  {
    day: "10/12", time: "15:20", sport: "Futsal Feminino",
    phase: "Chave Única · 2ª rodada", teamA: "Santa Inês", teamB: "Itapetinga",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "16:00", sport: "Futsal Masculino",
    phase: "Chave A · 3ª rodada", teamA: "Vencedor Jg 01", teamB: "Catu",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "16:00", sport: "Vôlei de Praia Feminino",
    phase: "Chave A · 2ª rodada", teamA: "Itapetinga", teamB: "Catu",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "16:00", sport: "Vôlei de Praia Masculino",
    phase: "Chave A · 2ª rodada", teamA: "Perdedor Jg 01", teamB: "Bom Jesus da Lapa",
    venue: "Praça da Lagoa",
  },
  {
    day: "10/12", time: "16:00", sport: "Vôlei de Quadra Misto",
    phase: "Chave A · 3ª rodada", teamA: "Vencedor Jg 01", teamB: "Teixeira de Freitas",
    venue: "Centro Social Urbano (CSU)",
  },
  {
    day: "10/12", time: "16:40", sport: "Futsal Masculino",
    phase: "Chave B · 3ª rodada", teamA: "Vencedor Jg 02", teamB: "Santa Inês",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "16:40", sport: "Vôlei de Praia Feminino",
    phase: "Chave A · 2ª rodada", teamA: "Santa Inês", teamB: "Teixeira de Freitas",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "16:40", sport: "Vôlei de Praia Masculino",
    phase: "Chave B · 2ª rodada", teamA: "Perdedor Jg 02", teamB: "Senhor do Bonfim",
    venue: "Praça da Lagoa",
  },
  {
    day: "10/12", time: "16:40", sport: "Vôlei de Quadra Misto",
    phase: "Chave B · 3ª rodada", teamA: "Vencedor Jg 02", teamB: "Catu",
    venue: "Centro Social Urbano (CSU)",
  },
  {
    day: "10/12", time: "17:20", sport: "Futsal Masculino",
    phase: "Chave C · 3ª rodada", teamA: "Vencedor Jg 03", teamB: "Teixeira de Freitas",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "17:20", sport: "Vôlei de Praia Feminino",
    phase: "Chave B · 2ª rodada", teamA: "Bom Jesus da Lapa", teamB: "Governador Mangabeira",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "10/12", time: "17:20", sport: "Vôlei de Praia Masculino",
    phase: "Chave C · 2ª rodada", teamA: "Perdedor Jg 03", teamB: "Catu",
    venue: "Praça da Lagoa",
  },
  {
    day: "10/12", time: "17:20", sport: "Vôlei de Quadra Misto",
    phase: "Chave C · 3ª rodada", teamA: "Vencedor Jg 03", teamB: "Bom Jesus da Lapa",
    venue: "Centro Social Urbano (CSU)",
  },
  {
    day: "10/12", time: "18:00", sport: "Vôlei de Praia Feminino",
    phase: "Chave B · 2ª rodada", teamA: "Guanambi", teamB: "Uruçuca",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "11/12", time: "07:30", sport: "Futevôlei",
    phase: "Chave B · 2ª rodada", teamA: "Bom Jesus da Lapa", teamB: "Santa Inês",
    venue: "Praça da Lagoa",
  },
  {
    day: "11/12", time: "07:30", sport: "Vôlei de Praia Feminino",
    phase: "Chave A · 3ª rodada", teamA: "Itapetinga", teamB: "Teixeira de Freitas",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "11/12", time: "07:30", sport: "Vôlei de Praia Masculino",
    phase: "Chave A · 3ª rodada", teamA: "Vencedor Jg 01", teamB: "Bom Jesus da Lapa",
    venue: "Praça da Lagoa",
  },
  {
    day: "11/12", time: "08:00", sport: "Basquete 3x3 Masculino",
    phase: "Semifinal", teamA: "1º Chave A", teamB: "2º Chave B",
    venue: "Centro Social Urbano (CSU)",
  },
  {
    day: "11/12", time: "08:00", sport: "Futevôlei",
    phase: "Chave B · 2ª rodada", teamA: "Serrinha", teamB: "Guanambi",
    venue: "Praça da Lagoa",
  },
  {
    day: "11/12", time: "08:10", sport: "Vôlei de Praia Feminino",
    phase: "Chave A · 3ª rodada", teamA: "Catu", teamB: "Santa Inês",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "11/12", time: "08:10", sport: "Vôlei de Praia Masculino",
    phase: "Chave B · 3ª rodada", teamA: "Vencedor Jg 02", teamB: "Senhor do Bonfim",
    venue: "Praça da Lagoa",
  },
  {
    day: "11/12", time: "08:20", sport: "Basquete 3x3 Masculino",
    phase: "Semifinal", teamA: "1º Chave B", teamB: "2º Chave A",
    venue: "Centro Social Urbano (CSU)",
  },
  {
    day: "11/12", time: "08:30", sport: "Futevôlei",
    phase: "Chave A · 3ª rodada", teamA: "Uruçuca", teamB: "Teixeira de Freitas",
    venue: "Praça da Lagoa",
  },
  {
    day: "11/12", time: "08:50", sport: "Vôlei de Praia Feminino",
    phase: "Chave B · 3ª rodada", teamA: "Governador Mangabeira", teamB: "Guanambi",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "11/12", time: "08:50", sport: "Vôlei de Praia Masculino",
    phase: "Chave C · 3ª rodada", teamA: "Vencedor Jg 03", teamB: "Catu",
    venue: "Praça da Lagoa",
  },
  {
    day: "11/12", time: "08:50", sport: "Vôlei de Quadra Misto",
    phase: "Semifinal", teamA: "1º Geral", teamB: "2º Melhor (índice técnico)",
    venue: "Centro Social Urbano (CSU)",
  },
  {
    day: "11/12", time: "09:00", sport: "Futevôlei",
    phase: "Chave A · 3ª rodada", teamA: "Catu", teamB: "Senhor do Bonfim",
    venue: "Praça da Lagoa",
  },
  {
    day: "11/12", time: "09:20", sport: "Futsal Masculino",
    phase: "Semifinal", teamA: "1º Geral", teamB: "2º Melhor (índice técnico)",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "11/12", time: "09:30", sport: "Futevôlei",
    phase: "Chave B · 3ª rodada", teamA: "Bom Jesus da Lapa", teamB: "Guanambi",
    venue: "Praça da Lagoa",
  },
  {
    day: "11/12", time: "09:30", sport: "Vôlei de Praia Feminino",
    phase: "Chave B · 3ª rodada", teamA: "Bom Jesus da Lapa", teamB: "Uruçuca",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "11/12", time: "09:40", sport: "Vôlei de Quadra Misto",
    phase: "Semifinal", teamA: "1º Colocado (outra chave)", teamB: "1º Colocado (outra chave)",
    venue: "Centro Social Urbano (CSU)",
  },
  {
    day: "11/12", time: "10:00", sport: "Baleado Misto",
    phase: "Chave C · 3ª rodada", teamA: "Vencedor Jg 03", teamB: "Itapetinga",
    venue: "IF Baiano - Campus Itapetinga",
  },
  {
    day: "11/12", time: "10:00", sport: "Futevôlei",
    phase: "Chave B · 3ª rodada", teamA: "Santa Inês", teamB: "Serrinha",
    venue: "Praça da Lagoa",
  },
  {
    day: "11/12", time: "10:00", sport: "Futsal Masculino",
    phase: "Semifinal", teamA: "1º Colocado (outra chave)", teamB: "1º Colocado (outra chave)",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "11/12", time: "10:30", sport: "Baleado Misto",
    phase: "Chave A · 3ª rodada", teamA: "Vencedor Jg 01", teamB: "Serrinha",
    venue: "IF Baiano - Campus Itapetinga",
  },
  {
    day: "11/12", time: "11:30", sport: "Baleado Misto",
    phase: "Semifinal", teamA: "1º Colocado (outra chave)", teamB: "1º Colocado (outra chave)",
    venue: "Centro Social Urbano (CSU)",
  },
  {
    day: "11/12", time: "12:00", sport: "Baleado Misto",
    phase: "Semifinal", teamA: "1º Geral", teamB: "2º Melhor (índice técnico)",
    venue: "Centro Social Urbano (CSU)",
  },
  {
    day: "11/12", time: "13:30", sport: "Baleado Misto",
    phase: "Final", teamA: "Vencedor Jg 11", teamB: "Vencedor Jg 10",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "11/12", time: "13:40", sport: "Basquete 3x3 Masculino",
    phase: "Final", teamA: "Vencedor Jg 07", teamB: "Vencedor Jg 08",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "11/12", time: "14:00", sport: "Futsal Feminino",
    phase: "Chave Única · 3ª rodada", teamA: "Bom Jesus da Lapa", teamB: "Itapetinga",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "11/12", time: "14:40", sport: "Futsal Feminino",
    phase: "Chave Única · 3ª rodada", teamA: "Guanambi", teamB: "Santa Inês",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "11/12", time: "15:30", sport: "Vôlei de Quadra Misto",
    phase: "Final", teamA: "Vencedor Jg 10", teamB: "Vencedor Jg 11",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "11/12", time: "16:00", sport: "Futevôlei",
    phase: "Semifinal", teamA: "1º Chave A", teamB: "2º Chave B",
    venue: "Praça da Lagoa",
  },
  {
    day: "11/12", time: "16:00", sport: "Futsal Masculino",
    phase: "Final", teamA: "Vencedor Jg 10", teamB: "Vencedor Jg 11",
    venue: "Ginásio Poliesportivo de Itapetinga",
  },
  {
    day: "11/12", time: "16:00", sport: "Vôlei de Praia Feminino",
    phase: "Semifinal", teamA: "1º Chave A", teamB: "2º Chave B",
    venue: "Praça da Lagoa",
  },
  {
    day: "11/12", time: "16:00", sport: "Vôlei de Praia Masculino",
    phase: "Semifinal", teamA: "1º Geral", teamB: "2º Melhor (índice técnico)",
    venue: "Praça da Lagoa",
  },
  {
    day: "11/12", time: "16:30", sport: "Futevôlei",
    phase: "Semifinal", teamA: "1º Chave B", teamB: "2º Chave A",
    venue: "Praça da Lagoa",
  },
  {
    day: "11/12", time: "16:40", sport: "Vôlei de Praia Feminino",
    phase: "Semifinal", teamA: "1º Chave B", teamB: "2º Chave A",
    venue: "Praça da Lagoa",
  },
  {
    day: "11/12", time: "16:40", sport: "Vôlei de Praia Masculino",
    phase: "Semifinal", teamA: "1º Colocado (outra chave)", teamB: "1º Colocado (outra chave)",
    venue: "Praça da Lagoa",
  },
  {
    day: "11/12", time: "17:10", sport: "Futevôlei",
    phase: "Final", teamA: "Vencedor Jg 13", teamB: "Vencedor Jg 14",
    venue: "Praça da Lagoa",
  },
  {
    day: "11/12", time: "18:00", sport: "Vôlei de Praia Feminino",
    phase: "Final", teamA: "Vencedor Jg 13", teamB: "Vencedor Jg 14",
    venue: "Praça da Lagoa",
  },
  {
    day: "11/12", time: "18:00", sport: "Vôlei de Praia Masculino",
    phase: "Final", teamA: "Vencedor Jg 10", teamB: "Vencedor Jg 11",
    venue: "Praça da Lagoa",
  },
];

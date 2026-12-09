// Pódio calculado a partir do placar das partidas.
//
// Cada "sport" (ex.: "Futsal Masculino", "Xadrez Misto") é uma prova do evento.
// Quando a prova tem final (mata-mata), o pódio vem dela: campeão, vice e quem
// venceu a disputa de 3º lugar (ou parou na semifinal). Prova só com rodadas de
// chave/única decide ouro, prata e bronze pela classificação. Prova que o placar
// não decide (xadrez, empates) mantém o pódio informado à mão pela organização.
import { collator, normalizedKey } from "../utils/text.js";

const DRAW_SPORT = /xadrez/i;

function roundOf(phase) {
  const text = String(phase || "").toLocaleLowerCase("pt-BR");
  if (/disputa de 3|3º lugar|3o lugar/.test(text)) return "bronze";
  if (/semifinal|semi-?final/.test(text)) return "semi";
  if (/quartas/.test(text)) return "quarters";
  if (/\bfinal\b/.test(text)) return "final";
  return "";
}

function played(match) {
  return (
    match.status === "finished" &&
    Number.isInteger(match.scoreA) &&
    Number.isInteger(match.scoreB)
  );
}

function decided(match) {
  return played(match) && match.scoreA !== match.scoreB;
}

function crowned(match) {
  return match.scoreA > match.scoreB ? match.teamA : match.teamB;
}

function runnerUp(match) {
  return match.scoreA > match.scoreB ? match.teamB : match.teamA;
}

// Algum jogo terminou empatado? Sem desempate registrado, o placar não decide
// a posição daquele confronto e o pódio precisa ser informado à mão.
function tied(matches) {
  return matches.some((match) => played(match) && match.scoreA === match.scoreB);
}

function standingsOf(matches) {
  const table = new Map();
  const row = (campus) => {
    if (!table.has(campus)) {
      table.set(campus, { campus, wins: 0, draws: 0, losses: 0, scored: 0, conceded: 0 });
    }
    return table.get(campus);
  };
  for (const match of matches) {
    if (!played(match)) continue;
    const home = row(match.teamA);
    const away = row(match.teamB);
    home.scored += match.scoreA;
    home.conceded += match.scoreB;
    away.scored += match.scoreB;
    away.conceded += match.scoreA;
    if (match.scoreA === match.scoreB) {
      home.draws += 1;
      away.draws += 1;
    } else if (match.scoreA > match.scoreB) {
      home.wins += 1;
      away.losses += 1;
    } else {
      away.wins += 1;
      home.losses += 1;
    }
  }
  return [...table.values()].map((item) => ({ ...item, balance: item.scored - item.conceded }));
}

// Classificação da fase de grupos: vitória 3, empate 1 e desempate por saldo.
function leagueRanking(matches) {
  const rows = standingsOf(matches);
  const points = (row) => row.wins * 3 + row.draws;
  return rows
    .slice()
    .sort(
      (a, b) =>
        points(b) - points(a) ||
        b.balance - a.balance ||
        b.scored - a.scored ||
        collator.compare(a.campus, b.campus)
    )
    .map((row) => row.campus);
}

// Pódio (1º, 2º e 3º) de uma prova a partir das partidas.
export function podiumOfSport(sport, matches) {
  const teams = [...new Set(matches.flatMap((match) => [match.teamA, match.teamB]))];
  if (teams.length < 2) return null;
  const final = matches.find((match) => roundOf(match.phase) === "final" && decided(match));
  if (final) {
    const bronzeMatch = matches.find((match) => roundOf(match.phase) === "bronze" && decided(match));
    const semi = matches.find((match) => roundOf(match.phase) === "semi" && decided(match));
    const third = bronzeMatch ? crowned(bronzeMatch) : semi ? runnerUp(semi) : null;
    const places = [crowned(final), runnerUp(final), third]
      .filter((team, index, list) => team && list.indexOf(team) === index)
      .map((campus, index) => ({ position: index + 1, campus }));
    return { sport, source: "placar", places };
  }
  const order = leagueRanking(matches);
  if (order.length < 2) return null;
  return {
    sport,
    source: "placar",
    places: order.slice(0, 3).map((campus, index) => ({ position: index + 1, campus })),
  };
}

// Pódio de todas as provas do evento.
export function scoredPodiums(matches, manualPodiums = []) {
  const bySport = new Map();
  for (const match of matches) {
    const key = String(match.sport ?? "");
    if (!bySport.has(key)) bySport.set(key, []);
    bySport.get(key).push(match);
  }
  const podiums = [];
  for (const [sport, sportMatches] of bySport) {
    if (DRAW_SPORT.test(sport) || tied(sportMatches)) continue;
    const podium = podiumOfSport(sport, sportMatches);
    if (podium) podiums.push(podium);
  }
  // Prova que o placar ainda não decidiu: vale o pódio registrado à mão.
  const computed = new Set(podiums.map((podium) => normalizedKey(podium.sport)));
  for (const podium of manualPodiumsByModality(manualPodiums)) {
    if (!computed.has(normalizedKey(podium.sport))) podiums.push(podium);
  }
  return podiums.sort((a, b) => collator.compare(a.sport, b.sport));
}

// Agrupa os registros manuais ("Futsal", 1º..3º) em um pódio por modalidade.
function manualPodiumsByModality(manualPodiums) {
  const groups = new Map();
  for (const podium of manualPodiums) {
    if (!podium.campus) continue;
    if (!groups.has(podium.modalityKey)) {
      groups.set(podium.modalityKey, { sport: podium.modality, source: "manual", places: [] });
    }
    groups.get(podium.modalityKey).places.push({ position: podium.position, campus: podium.campus.name });
  }
  return [...groups.values()].map((group) => ({
    ...group,
    places: group.places.sort((a, b) => a.position - b.position),
  }));
}

// Quadro de medalhas: ouro, prata e bronze saem do pódio de cada prova.
export function scoredMedals(podiums) {
  const table = new Map();
  const add = (campus, position) => {
    if (!table.has(campus)) {
      table.set(campus, { campus, gold: 0, silver: 0, bronze: 0 });
    }
    const row = table.get(campus);
    if (position === 1) row.gold += 1;
    if (position === 2) row.silver += 1;
    if (position === 3) row.bronze += 1;
  };
  for (const podium of podiums) {
    for (const place of podium.places) add(place.campus, place.position);
  }
  return [...table.values()]
    .map((row) => ({ ...row, total: row.gold + row.silver + row.bronze }))
    .sort(
      (a, b) =>
        b.gold - a.gold || b.silver - a.silver || b.bronze - a.bronze || collator.compare(a.campus, b.campus)
    );
}

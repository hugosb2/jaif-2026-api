// Quadro de medalhas calculado a partir do placar das partidas.
//
// Cada "sport" (ex.: "Futsal Masculino", "Xadrez Misto") é uma prova do evento.
// Quando a prova tem final (mata-mata), as colocações vêm dela: campeão, vice e
// quem venceu a disputa de 3º lugar (ou parou na semifinal). Prova só com
// rodadas de chave/única decide ouro, prata e bronze pela classificação. Prova
// que o placar não decide (empates sem desempate, xadrez) não distribui medalha —
// e o mesmo vale para a prova com uma partida de WO duplo (números 29-42).
import { collator } from "../utils/text.js";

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

// WO: a equipe que não se apresentou perde a partida; o placar numérico não vale.
function walkover(match) {
  return (match.woA === true || match.woB === true) && match.status === "finished";
}

// WO duplo: nenhuma das equipes se apresentou. A partida não vale vitória para
// ninguém — as duas ficam com derrota, sem tentos, e não decide colocação.
function doubleWalkover(match) {
  return walkover(match) && match.woA === true && match.woB === true;
}

function decided(match) {
  return (walkover(match) && !doubleWalkover(match)) || (played(match) && match.scoreA !== match.scoreB);
}

function crowned(match) {
  if (match.woA) return match.teamB;
  return match.scoreA > match.scoreB ? match.teamA : match.teamB;
}

function runnerUp(match) {
  if (match.woA) return match.teamA;
  return match.scoreA > match.scoreB ? match.teamB : match.teamA;
}

// Algum jogo terminou empatado? Sem desempate registrado, o placar não decide
// as colocações daquela prova.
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
    if (walkover(match)) {
      const home = row(match.teamA);
      const away = row(match.teamB);
      if (doubleWalkover(match)) {
        home.losses += 1;
        away.losses += 1;
      } else if (match.woA) {
        away.wins += 1;
        home.losses += 1;
      } else {
        home.wins += 1;
        away.losses += 1;
      }
      continue;
    }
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

// Colocações (1º, 2º e 3º) de uma prova a partir das partidas.
export function placesOfSport(sport, matches) {
  // WO duplo não distribui medalha: sem campeão, a prova fica sem pódio (mesmo
  // que parciais anteriores existam).
  if (matches.some(doubleWalkover)) return null;
  const teams = [...new Set(matches.flatMap((match) => [match.teamA, match.teamB]))];
  if (teams.length < 2) return null;
  const final = matches.find((match) => roundOf(match.phase) === "final" && decided(match));
  if (final) {
    const bronzeMatch = matches.find((match) => roundOf(match.phase) === "bronze" && decided(match));
    const semi = matches.find((match) => roundOf(match.phase) === "semi" && decided(match));
    const third = bronzeMatch ? crowned(bronzeMatch) : semi ? runnerUp(semi) : null;
    return {
      sport,
      places: [crowned(final), runnerUp(final), third]
        .filter((team, index, list) => team && list.indexOf(team) === index)
        .map((campus, index) => ({ position: index + 1, campus })),
    };
  }
  const order = leagueRanking(matches);
  if (order.length < 2) return null;
  return {
    sport,
    places: order.slice(0, 3).map((campus, index) => ({ position: index + 1, campus })),
  };
}

// Colocações de todas as provas do evento.
export function scoredPlaces(matches) {
  const bySport = new Map();
  for (const match of matches) {
    const key = String(match.sport ?? "");
    if (!bySport.has(key)) bySport.set(key, []);
    bySport.get(key).push(match);
  }
  const places = [];
  for (const [sport, sportMatches] of bySport) {
    if (DRAW_SPORT.test(sport) || tied(sportMatches)) continue;
    const result = placesOfSport(sport, sportMatches);
    if (result) places.push(result);
  }
  return places.sort((a, b) => collator.compare(a.sport, b.sport));
}

// Quadro de medalhas: ouro, prata e bronze saem das colocações de cada prova.
export function scoredMedals(places) {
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
  for (const result of places) {
    for (const place of result.places) add(place.campus, place.position);
  }
  return [...table.values()]
    .map((row) => ({ ...row, total: row.gold + row.silver + row.bronze }))
    .sort(
      (a, b) =>
        b.gold - a.gold || b.silver - a.silver || b.bronze - a.bronze || collator.compare(a.campus, b.campus)
    );
}

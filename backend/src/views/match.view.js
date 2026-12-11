function iso(value) {
  return value instanceof Date ? value.toISOString() : value;
}

export function matchView(match) {
  return {
    id: match.id,
    day: match.day,
    time: match.time,
    sport: match.sport,
    phase: match.phase,
    teamA: match.teamA,
    teamB: match.teamB,
    venue: match.venue,
    status: match.status,
    scoreA: match.scoreA,
    scoreB: match.scoreB,
    woA: match.woA === true,
    woB: match.woB === true,
    createdAt: iso(match.createdAt),
    updatedAt: iso(match.updatedAt),
  };
}

export function recentMatchView(match) {
  return {
    id: match.id,
    day: match.day,
    time: match.time,
    sport: match.sport,
    phase: match.phase,
    teamA: match.teamA,
    teamB: match.teamB,
    status: match.status,
    scoreA: match.scoreA,
    scoreB: match.scoreB,
    woA: match.woA === true,
    woB: match.woB === true,
  };
}
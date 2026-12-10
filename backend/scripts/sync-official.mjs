// Reaplica a programação oficial (backend/scripts/official-schedule.mjs) no
// banco SQLite, substituindo as partidas cadastradas.
//
// Uso: npm run db:official
import { prisma } from "../src/db/prisma.js";
import { OFFICIAL_DAYS, OFFICIAL_MATCHES } from "./official-schedule.mjs";

const dayIds = OFFICIAL_DAYS.map((day) => day.id);

try {
  const removed = await prisma.match.deleteMany();
  const invalid = OFFICIAL_MATCHES.filter(
    (match) => !dayIds.includes(match.day) || !match.time || !match.sport
  );
  if (invalid.length > 0) {
    throw new Error("programação oficial inválida: " + JSON.stringify(invalid[0]));
  }

  await prisma.match.createMany({
    data: OFFICIAL_MATCHES.map((match) => ({
      day: match.day,
      time: match.time,
      sport: match.sport,
      phase: match.phase ?? "",
      teamA: match.teamA,
      teamB: match.teamB,
      venue: match.venue,
      status: "scheduled",
      scoreA: null,
      scoreB: null,
    })),
  });

  const byDay = OFFICIAL_MATCHES.reduce((acc, match) => {
    acc[match.day] = (acc[match.day] ?? 0) + 1;
    return acc;
  }, {});
  const bySport = OFFICIAL_MATCHES.reduce((acc, match) => {
    acc[match.sport] = (acc[match.sport] ?? 0) + 1;
    return acc;
  }, {});

  console.log(
    "[oficial] " +
      OFFICIAL_MATCHES.length +
      " partida(s) aplicada(s) após remover " +
      removed.count +
      "."
  );
  for (const [day, total] of Object.entries(byDay)) {
    console.log("[oficial] " + day + ": " + total + " partida(s)");
  }
  for (const [sport, total] of Object.entries(bySport)) {
    console.log("[oficial] " + sport + ": " + total + " partida(s)");
  }
} catch (error) {
  console.error("[oficial] falha:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}

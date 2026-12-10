// Reaplica a programação oficial (backend/scripts/official-schedule.mjs) no
// banco SQLite, substituindo as partidas cadastradas — preservando placares.
//
// Antes de apagar, guarda um backup em data/backups/ e relê os placares já
// lançados; depois de recriar a tabela, reaplica o placar de cada partida que
// tenha correspondência exata (dia + horário + modalidade + equipes).
//
// Uso: npm run db:official
import { mkdirSync, writeFileSync } from "node:fs";
import { prisma } from "../src/db/prisma.js";
import { OFFICIAL_DAYS, OFFICIAL_MATCHES } from "./official-schedule.mjs";

const dayIds = OFFICIAL_DAYS.map((day) => day.id);

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function matchKey(match) {
  return [match.day, match.time, match.sport, match.teamA, match.teamB]
    .map(normalize)
    .join("|");
}

async function backup(matches) {
  if (matches.length === 0) return null;
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const dir = new URL("../data/backups/", import.meta.url);
  mkdirSync(dir, { recursive: true });
  const file = new URL("matches-" + stamp + ".json", dir);
  writeFileSync(file, JSON.stringify(matches, null, 2), "utf8");
  return file.pathname;
}

try {
  const previous = await prisma.match.findMany();
  const backupFile = await backup(previous);

  const scores = new Map();
  for (const match of previous) {
    if (match.scoreA === null && match.scoreB === null) continue;
    scores.set(matchKey(match), {
      scoreA: match.scoreA,
      scoreB: match.scoreB,
      status: match.status,
    });
  }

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

  const created = await prisma.match.findMany();
  const restored = [];
  for (const match of created) {
    const saved = scores.get(matchKey(match));
    if (!saved) continue;
    await prisma.match.update({
      where: { id: match.id },
      data: {
        scoreA: saved.scoreA,
        scoreB: saved.scoreB,
        status: saved.status === "scheduled" ? "final" : saved.status,
      },
    });
    restored.push(match.day + " " + match.time + " " + match.sport);
  }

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
  if (backupFile) console.log("[oficial] backup do banco anterior: " + backupFile);
  console.log("[oficial] placares preservados: " + restored.length);
  for (const item of restored) console.log("[oficial]   " + item);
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

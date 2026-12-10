// Reconcilia o banco com a programação oficial (official-schedule.mjs) SEM
// apagar o que já foi lançado:
//   - partida oficial que já existe (dia + horário + modalidade + equipes) é
//     mantida, só atualizando fase e local — placar e status ficam intactos;
//   - partida oficial que não existe é criada como "scheduled";
//   - partida fora da tabela oficial sem placar é removida;
//   - partida fora da tabela oficial COM placar é preservada e listada para
//     decisão manual.
//
// Antes de mexer, grava um backup em data/backups/.
//
// Uso: npm run db:official            (aplica)
//      npm run db:official -- --dry-run (só mostra o que mudaria)
import { mkdirSync, writeFileSync } from "node:fs";
import { prisma } from "../src/db/prisma.js";
import { OFFICIAL_DAYS, OFFICIAL_MATCHES } from "./official-schedule.mjs";

const dayIds = OFFICIAL_DAYS.map((day) => day.id);
const dryRun = process.argv.includes("--dry-run");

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

function hasScore(match) {
  return match.scoreA !== null || match.scoreB !== null;
}

function backup(matches) {
  if (matches.length === 0) return null;
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const dir = new URL("../data/backups/", import.meta.url);
  mkdirSync(dir, { recursive: true });
  const file = new URL("matches-" + stamp + ".json", dir);
  writeFileSync(file, JSON.stringify(matches, null, 2), "utf8");
  return file.pathname;
}

function cleanPartida(match) {
  return match.day + " " + match.time + " " + match.sport + ": " + match.teamA + " x " + match.teamB;
}

try {
  const invalid = OFFICIAL_MATCHES.filter(
    (match) => !dayIds.includes(match.day) || !match.time || !match.sport
  );
  if (invalid.length > 0) {
    throw new Error("programação oficial inválida: " + JSON.stringify(invalid[0]));
  }

  const previous = await prisma.match.findMany();
  const backupFile = dryRun ? null : backup(previous);

  const pool = new Map();
  for (const match of previous) {
    const key = matchKey(match);
    const list = pool.get(key) ?? [];
    list.push(match);
    pool.set(key, list);
  }

  let created = 0;
  let updated = 0;
  let unchanged = 0;
  const used = new Set();

  for (const official of OFFICIAL_MATCHES) {
    const key = matchKey(official);
    const candidates = (pool.get(key) ?? []).filter((match) => !used.has(match.id));
    candidates.sort((a, b) => Number(hasScore(b)) - Number(hasScore(a)));
    const current = candidates[0];

    if (!current) {
      if (!dryRun) await prisma.match.create({
        data: {
          day: official.day,
          time: official.time,
          sport: official.sport,
          phase: official.phase ?? "",
          teamA: official.teamA,
          teamB: official.teamB,
          venue: official.venue,
          status: "scheduled",
          scoreA: null,
          scoreB: null,
        },
      });
      created += 1;
      continue;
    }

    used.add(current.id);
    const phase = official.phase ?? "";
    if (current.phase !== phase || current.venue !== official.venue) {
      if (!dryRun) await prisma.match.update({
        where: { id: current.id },
        data: { phase, venue: official.venue },
      });
      updated += 1;
    } else {
      unchanged += 1;
    }
  }

  const removed = [];
  const keptWithScore = [];
  for (const match of previous) {
    if (used.has(match.id)) continue;
    if (hasScore(match)) {
      keptWithScore.push(match);
      continue;
    }
    if (!dryRun) await prisma.match.delete({ where: { id: match.id } });
    removed.push(match);
  }

  const total = dryRun ? previous.length - removed.length + created : await prisma.match.count();
  const comPlacar = dryRun
    ? previous.filter((match) => match.scoreA !== null || match.scoreB !== null).length
    : await prisma.match.count({
        where: { OR: [{ scoreA: { not: null } }, { scoreB: { not: null } }] },
      });

  console.log(
    "[oficial] " +
      (dryRun ? "simulação (nada foi gravado) — " : "") +
      "tabela reconciliada: " +
      total +
      " partida(s) no banco."
  );
  if (backupFile) console.log("[oficial] backup do estado anterior: " + backupFile);
  console.log(
    "[oficial] criadas: " + created + " · atualizadas: " + updated + " · sem mudança: " + unchanged
  );
  console.log("[oficial] removidas por não existirem na tabela oficial: " + removed.length);
  for (const match of removed) console.log("[oficial]   - " + cleanPartida(match));
  console.log("[oficial] placares mantidos: " + comPlacar);
  if (keptWithScore.length > 0) {
    console.log("[oficial] atenção: " + keptWithScore.length + " partida(s) com placar fora da tabela oficial (mantidas):");
    for (const match of keptWithScore) console.log("[oficial]   ! " + cleanPartida(match));
  }
} catch (error) {
  console.error("[oficial] falha:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}

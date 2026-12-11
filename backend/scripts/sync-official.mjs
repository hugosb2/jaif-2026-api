// Reconcilia o banco com a programaÃ§Ã£o oficial (official-schedule.mjs) SEM
// apagar o que jÃ¡ foi lanÃ§ado:
//   - partida oficial que jÃ¡ existe (dia + horÃ¡rio + modalidade + equipes) Ã©
//     mantida, sÃ³ atualizando fase e local â€” placar e status ficam intactos;
//   - partida oficial que nÃ£o existe Ã© criada como "scheduled";
//   - partida fora da tabela oficial sem placar Ã© removida;
//   - partida fora da tabela oficial COM placar Ã© preservada e listada para
//     decisÃ£o manual.
//
// Antes de mexer, grava um backup em data/backups/.
//
// Uso: npm run db:official            (aplica)
//      npm run db:official -- --dry-run (sÃ³ mostra o que mudaria)
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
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
  return match.scoreA !== null || match.scoreB !== null || match.woA === true || match.woB === true;
}

// Snapshot do estado real das partidas (data/backups no servidor ou
// scripts/backups no repositório). Serve de rede de segurança: se a partida
// existir no snapshot com placar, o placar volta mesmo que o banco tenha sido
// recriado por uma migração.
function loadSnapshotScores() {
  const map = new Map();
  const dirs = ["../data/backups/", "./backups/"];
  for (const dir of dirs) {
    let files = [];
    try {
      files = readdirSync(new URL(dir, import.meta.url)).filter((name) => name.endsWith(".json")).sort();
    } catch {
      continue;
    }
    for (const name of files) {
      try {
        const data = JSON.parse(readFileSync(new URL(name, new URL(dir, import.meta.url)), "utf8"));
        for (const match of data.matches ?? []) {
          if (match.scoreA === null && match.scoreB === null && !match.woA && !match.woB) continue;
          const key = matchKey(match);
          if (!map.has(key)) map.set(key, { scoreA: match.scoreA, scoreB: match.scoreB, status: match.status, woA: match.woA === true, woB: match.woB === true });
        }
      } catch {
        continue;
      }
    }
  }
  return map;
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
    throw new Error("programaÃ§Ã£o oficial invÃ¡lida: " + JSON.stringify(invalid[0]));
  }

  const snapshot = loadSnapshotScores();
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
  let restoredFromSnapshot = 0;
  let updated = 0;
  let unchanged = 0;
  const used = new Set();

  for (const official of OFFICIAL_MATCHES) {
    const key = matchKey(official);
    const candidates = (pool.get(key) ?? []).filter((match) => !used.has(match.id));
    candidates.sort((a, b) => Number(hasScore(b)) - Number(hasScore(a)));
    const current = candidates[0];

    if (!current) {
      const fromSnapshot = snapshot.get(key);
      if (!dryRun) await prisma.match.create({
        data: {
          day: official.day,
          time: official.time,
          sport: official.sport,
          phase: official.phase ?? "",
          teamA: official.teamA,
          teamB: official.teamB,
          venue: official.venue,
          status: fromSnapshot?.status ?? "scheduled",
          scoreA: fromSnapshot?.scoreA ?? null,
          scoreB: fromSnapshot?.scoreB ?? null,
          woA: fromSnapshot?.woA === true,
          woB: fromSnapshot?.woB === true,
        },
      });
      if (fromSnapshot) restoredFromSnapshot += 1;
      created += 1;
      continue;
    }

    used.add(current.id);
    const phase = official.phase ?? "";
    if (!hasScore(current) && snapshot.has(key)) {
      const saved = snapshot.get(key);
      if (!dryRun) await prisma.match.update({
        where: { id: current.id },
        data: { scoreA: saved.scoreA, scoreB: saved.scoreB, status: saved.status ?? "finished", woA: saved.woA === true, woB: saved.woB === true },
      });
      restoredFromSnapshot += 1;
    }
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
      (dryRun ? "simulaÃ§Ã£o (nada foi gravado) â€” " : "") +
      "tabela reconciliada: " +
      total +
      " partida(s) no banco."
  );
  if (backupFile) console.log("[oficial] backup do estado anterior: " + backupFile);
  console.log(
    "[oficial] criadas: " + created + " Â· atualizadas: " + updated + " Â· sem mudanÃ§a: " + unchanged
  );
  console.log("[oficial] removidas por nÃ£o existirem na tabela oficial: " + removed.length);
  for (const match of removed) console.log("[oficial]   - " + cleanPartida(match));
  console.log("[oficial] placares mantidos: " + comPlacar);
  if (restoredFromSnapshot > 0) {
    console.log("[oficial] placares recuperados do snapshot: " + restoredFromSnapshot);
  }
  if (keptWithScore.length > 0) {
    console.log("[oficial] atenÃ§Ã£o: " + keptWithScore.length + " partida(s) com placar fora da tabela oficial (mantidas):");
    for (const match of keptWithScore) console.log("[oficial]   ! " + cleanPartida(match));
  }
} catch (error) {
  console.error("[oficial] falha:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}


// Restaura as partidas exatamente como estão no snapshot JSON (inclusive
// placares e status). Usado como rollback caso a reconciliação dê errado.
//
// Uso: npm run db:restore                      (snapshot mais recente)
//      npm run db:restore -- <arquivo>.json    (snapshot específico)
//      npm run db:restore -- --dry-run         (só mostra)
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { prisma } from "../src/db/prisma.js";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const explicit = args.find((arg) => !arg.startsWith("--"));

function snapshotFile() {
  if (explicit) return explicit;
  const dir = fileURLToPath(new URL("./backups/", import.meta.url));
  let files = [];
  try {
    files = readdirSync(dir).filter((name) => name.endsWith(".json")).sort();
  } catch {
    throw new Error("nenhum snapshot em scripts/backups/");
  }
  if (files.length === 0) throw new Error("nenhum snapshot em scripts/backups/");
  return dir + files[files.length - 1];
}

try {
  const file = snapshotFile();
  const data = JSON.parse(readFileSync(file, "utf8"));
  const matches = data.matches ?? [];
  if (matches.length === 0) throw new Error("snapshot vazio: " + file);

  const scored = matches.filter((match) => match.scoreA !== null || match.scoreB !== null || match.woA || match.woB);
  const required = ["day", "time", "sport", "teamA", "teamB", "venue"];
  for (const match of matches) {
    for (const field of required) {
      if (!match[field]) throw new Error("snapshot inválido (" + field + "): " + JSON.stringify(match));
    }
  }

  console.log(
    "[restore] " +
      (dryRun ? "simulação — " : "") +
      matches.length +
      " partida(s) de " +
      file
  );
  console.log("[restore] placares no snapshot: " + scored.length);
  for (const match of scored) {
    const placar = match.woA && match.woB ? "WO duplo" : match.woA || match.woB ? "WO" : match.scoreA + "x" + match.scoreB;
    console.log("  " + match.day + " " + match.time + " " + match.sport + ": " + match.teamA + " " + placar + " " + match.teamB + " [" + match.status + "]");
  }

  if (!dryRun) {
    await prisma.match.deleteMany();
    for (const match of matches) {
      await prisma.match.create({
        data: {
          day: match.day,
          time: match.time,
          sport: match.sport,
          phase: match.phase ?? "",
          teamA: match.teamA,
          teamB: match.teamB,
          venue: match.venue,
          status: match.status ?? "scheduled",
          scoreA: match.scoreA ?? null,
          scoreB: match.scoreB ?? null,
          // WO duplo (as duas equipes ausentes) é válido: as duas perdem e a
          // prova não distribui medalha. Vide src/services/scoring.js.
          woA: match.woA === true,
          woB: match.woB === true,
        },
      });
    }
    const total = await prisma.match.count();
    const comPlacar = await prisma.match.count({
      where: { OR: [{ scoreA: { not: null } }, { scoreB: { not: null } }] },
    });
    console.log("[restore] aplicado: " + total + " partida(s), " + comPlacar + " com placar.");
  }
} catch (error) {
  console.error("[restore] falha:", error.message ?? error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}

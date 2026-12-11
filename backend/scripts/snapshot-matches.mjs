// Grava um snapshot das partidas em scripts/backups/ (versionado no git).
//
// Uso: npm run db:snapshot
//      npm run db:snapshot -- --from-api https://api.jaif2026.com.br/api/public/schedule
//
// Sem --from-api, lê o banco local (DATABASE_URL). O snapshot alimenta o
// db:official como rede de segurança e o db:restore como rollback.
import { mkdirSync, writeFileSync } from "node:fs";
import { prisma } from "../src/db/prisma.js";

const args = process.argv.slice(2);
const apiIndex = args.indexOf("--from-api");
const api = apiIndex >= 0 ? args[apiIndex + 1] : "";

const FIELDS = ["id", "day", "time", "sport", "phase", "teamA", "teamB", "venue", "status", "scoreA", "scoreB", "woA", "woB"];

async function fromApi(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("API respondeu " + response.status);
  const data = await response.json();
  if (!Array.isArray(data.matches)) throw new Error("resposta sem lista de partidas");
  return data.matches;
}

async function fromDatabase() {
  const rows = await prisma.match.findMany({ orderBy: [{ day: "asc" }, { time: "asc" }, { id: "asc" }] });
  return rows.map((row) => ({ ...row }));
}

try {
  const matches = (api ? await fromApi(api) : await fromDatabase()).map((match) =>
    Object.fromEntries(FIELDS.map((field) => [field, match[field] ?? null]))
  );
  if (matches.length === 0) throw new Error("nenhuma partida para gravar");

  const capturedAt = new Date().toISOString();
  const day = capturedAt.slice(0, 10);
  const dir = new URL("./backups/", import.meta.url);
  mkdirSync(dir, { recursive: true });
  const file = new URL("matches-" + day + ".json", dir);
  writeFileSync(
    file,
    JSON.stringify({ capturedAt, source: api || "banco local", total: matches.length, matches }, null, 2),
    "utf8"
  );

  const scored = matches.filter((match) => match.scoreA !== null || match.scoreB !== null || match.woA || match.woB);
  console.log("[snapshot] " + matches.length + " partida(s) de " + (api || "banco local"));
  console.log("[snapshot] placares: " + scored.length);
  for (const match of scored) {
    const placar = match.woA || match.woB ? "WO" : match.scoreA + "x" + match.scoreB;
    console.log("  " + match.day + " " + match.time + " " + match.sport + ": " + match.teamA + " " + placar + " " + match.teamB + " [" + match.status + "]");
  }
  console.log("[snapshot] gravado em " + file.pathname);
} catch (error) {
  console.error("[snapshot] falha:", error.message ?? error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}

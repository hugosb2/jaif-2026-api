// Popula o banco SQLite a partir de backend/data/db.json (dados legados)
// ou, quando o arquivo não existe, cria os 12 campi e aplica a tabela oficial
// de jogos de 2026 (scripts/official-schedule.mjs).
import fs from "node:fs/promises";
import path from "node:path";
import { ROOT } from "../src/config.js";
import { prisma } from "../src/db/prisma.js";
import { normalizedKey } from "../src/utils/text.js";
import { OFFICIAL_MATCHES } from "./official-schedule.mjs";

const SEED_CAMPUSES = [
  "Alagoinhas",
  "Bom Jesus da Lapa",
  "Catu",
  "Governador Mangabeira",
  "Guanambi",
  "Itapetinga",
  "Santa Inês",
  "Senhor do Bonfim",
  "Serrinha",
  "Teixeira de Freitas",
  "Uruçuca",
  "Valença",
];

function dateOrNow(value) {
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

function positiveInt(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : fallback;
}

function statusOr(value, fallback) {
  return ["pending", "confirmed", "inactive"].includes(value) ? value : fallback;
}

async function readLegacy() {
  try {
    const raw = await fs.readFile(path.join(ROOT, "data", "db.json"), "utf8");
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

async function seedFromLegacy(legacy) {
  const campuses = Array.isArray(legacy.campuses) ? legacy.campuses : [];
  if (campuses.length === 0) return false;

  const campusIds = new Set();
  await prisma.$transaction(async (tx) => {
    for (const campus of campuses) {
      if (!campus || typeof campus.name !== "string" || !campus.name.trim()) continue;
      const name = campus.name.trim();
      const data = {
        name,
        nameKey: normalizedKey(name),
        status: statusOr(campus.status, "confirmed"),
        gold: positiveInt(campus.standing?.gold),
        silver: positiveInt(campus.standing?.silver),
        bronze: positiveInt(campus.standing?.bronze),
        createdAt: dateOrNow(campus.createdAt),
        updatedAt: dateOrNow(campus.updatedAt),
      };
      if (Number.isInteger(Number(campus.id)) && Number(campus.id) > 0) data.id = Number(campus.id);
      const created = await tx.campus.create({ data });
      campusIds.add(created.id);
    }

    const matches = Array.isArray(legacy.matches) ? legacy.matches : [];
    for (const match of matches) {
      if (!match || !match.day || !match.time || !match.sport) continue;
      const data = {
        day: String(match.day),
        time: String(match.time),
        sport: String(match.sport),
        phase: String(match.phase || ""),
        teamA: String(match.teamA || ""),
        teamB: String(match.teamB || ""),
        venue: String(match.venue || ""),
        status: String(match.status || "scheduled"),
        scoreA: match.scoreA === null || match.scoreA === undefined ? null : positiveInt(match.scoreA, null),
        scoreB: match.scoreB === null || match.scoreB === undefined ? null : positiveInt(match.scoreB, null),
        createdAt: dateOrNow(match.createdAt),
        updatedAt: dateOrNow(match.updatedAt),
      };
      if (Number.isInteger(Number(match.id)) && Number(match.id) > 0) data.id = Number(match.id);
      await tx.match.create({ data });
    }

  });

  return true;
}

function officialMatchData(match) {
  return {
    day: match.day,
    time: match.time,
    sport: match.sport,
    phase: match.phase,
    teamA: match.teamA,
    teamB: match.teamB,
    venue: match.venue,
    status: "scheduled",
    scoreA: null,
    scoreB: null,
  };
}

async function seedDefault() {
  await prisma.$transaction(async (tx) => {
    for (const name of SEED_CAMPUSES) {
      await tx.campus.create({
        data: { name, nameKey: normalizedKey(name), status: "confirmed" },
      });
    }
    await tx.match.createMany({ data: OFFICIAL_MATCHES.map(officialMatchData) });
  });
}

try {
  const existing = await prisma.campus.count();
  if (existing > 0) {
    console.log("[seed] banco já possui " + existing + " campus(es); nada a fazer.");
  } else {
    const legacy = await readLegacy();
    const migrated = legacy ? await seedFromLegacy(legacy) : false;
    if (!migrated) await seedDefault();
    const [campuses, matches] = await Promise.all([
      prisma.campus.count(),
      prisma.match.count(),
    ]);
    console.log(
      "[seed] concluído: " +
        campuses + " campus(es), " +
        matches + " partida(s)" +
        (migrated
          ? " (migrados de backend/data/db.json)."
          : " (seed inicial + tabela oficial de 2026).")
    );
  }
} catch (error) {
  console.error("[seed] falha:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
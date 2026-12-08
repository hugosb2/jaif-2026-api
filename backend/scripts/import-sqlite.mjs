// Migra os dados do SQLite local (backend/data/jaif.db) para o PostgreSQL (Neon).
// Uso: DATABASE_URL=<postgres-url> node scripts/import-sqlite.mjs
import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prisma } from "../src/db/prisma.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sqlite = new DatabaseSync(path.join(ROOT, "data", "jaif.db"), { readOnly: true });
const rows = (table) => sqlite.prepare('SELECT * FROM "' + table + '" ORDER BY id').all();

const toDate = (value) => (value ? new Date(value) : null);
const toBool = (value) => Boolean(value);

async function main() {
  const users = rows("User").map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.passwordHash,
    role: row.role,
    active: toBool(row.active),
    lastLoginAt: toDate(row.lastLoginAt),
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  }));
  const campuses = rows("Campus").map((row) => ({
    id: row.id,
    name: row.name,
    nameKey: row.nameKey,
    status: row.status,
    gold: row.gold,
    silver: row.silver,
    bronze: row.bronze,
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  }));
  const matches = rows("Match").map((row) => ({
    id: row.id,
    day: row.day,
    time: row.time,
    sport: row.sport,
    phase: row.phase,
    teamA: row.teamA,
    teamB: row.teamB,
    venue: row.venue,
    status: row.status,
    scoreA: row.scoreA,
    scoreB: row.scoreB,
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  }));
  const podiums = rows("Podium").map((row) => ({
    id: row.id,
    modality: row.modality,
    modalityKey: row.modalityKey,
    position: row.position,
    campusId: row.campusId,
    members: row.members,
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  }));
  const logs = rows("AuditLog").map((row) => ({
    id: row.id,
    userId: row.userId,
    userName: row.userName,
    userEmail: row.userEmail,
    userRole: row.userRole,
    action: row.action,
    entity: row.entity,
    entityId: row.entityId,
    summary: row.summary,
    metadata: row.metadata,
    ip: row.ip,
    createdAt: toDate(row.createdAt),
  }));

  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "AuditLog", "Podium", "Match", "Campus", "User" RESTART IDENTITY CASCADE'
  );
  await prisma.user.createMany({ data: users });
  await prisma.campus.createMany({ data: campuses });
  await prisma.match.createMany({ data: matches });
  await prisma.podium.createMany({ data: podiums });
  await prisma.auditLog.createMany({ data: logs });

  for (const table of ["User", "Campus", "Match", "Podium", "AuditLog"]) {
    const quoted = '"' + table + '"';
    await prisma.$executeRawUnsafe(
      `SELECT setval(pg_get_serial_sequence('${quoted}', 'id'), COALESCE((SELECT MAX("id") FROM ${quoted}), 1), true)`
    );
  }

  const counts = {
    users: await prisma.user.count(),
    campuses: await prisma.campus.count(),
    matches: await prisma.match.count(),
    podiums: await prisma.podium.count(),
    logs: await prisma.auditLog.count(),
  };
  console.log("[import] concluído:", counts);
  if (
    counts.users !== users.length ||
    counts.campuses !== campuses.length ||
    counts.matches !== matches.length ||
    counts.podiums !== podiums.length ||
    counts.logs !== logs.length
  ) {
    throw new Error("contagem divergente após a importação");
  }
}

try {
  await main();
} catch (error) {
  console.error("[import] falha:", error);
  process.exitCode = 1;
} finally {
  sqlite.close();
  await prisma.$disconnect();
}

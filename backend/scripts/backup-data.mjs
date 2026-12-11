// Backup completo do banco (e não só das partidas, como o db:snapshot):
// Campus, User (sem o hash da senha), Match, GalleryImage, Setting, PodiumEntry
// e AuditLog. Não toca em nada — só lê.
//
// Uso: npm run db:backup
//      npm run db:backup -- --dir /var/www/jaif/backups
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { prisma } from "../src/db/prisma.js";

// Limite do que vai para o JSON: imagens da galeria podem ser grandes.
const GALLERY_LIMIT = 60;
const AUDIT_LIMIT = 300;

const args = process.argv.slice(2);
const dirIndex = args.indexOf("--dir");
const baseDir = dirIndex >= 0 ? args[dirIndex + 1] : undefined;

try {
  const [campuses, users, matches, gallery, settings, podiumEntries] = await Promise.all([
    prisma.campus.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({
      orderBy: { id: "asc" },
      select: { id: true, name: true, email: true, role: true, active: true, lastLoginAt: true, createdAt: true },
    }),
    prisma.match.findMany({ orderBy: [{ day: "asc" }, { time: "asc" }, { id: "asc" }] }),
    prisma.galleryImage.findMany({ orderBy: { id: "desc" }, take: GALLERY_LIMIT }),
    prisma.setting.findMany({ orderBy: { key: "asc" } }),
    prisma.podiumEntry.findMany({ orderBy: [{ sport: "asc" }, { position: "asc" }] }),
  ]);
  const auditLogs = await prisma.auditLog.findMany({ orderBy: { id: "desc" }, take: AUDIT_LIMIT });

  const capturedAt = new Date().toISOString();
  const stamp = capturedAt.replace(/[:.]/g, "-");
  const dir = baseDir
    ? path.resolve(baseDir)
    : path.join(process.cwd(), "backups");
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "jaif-dados-" + stamp + ".json");

  const data = {
    capturedAt,
    source: process.env.DATABASE_URL || "(padrão)",
    totals: {
      campuses: campuses.length,
      users: users.length,
      matches: matches.length,
      gallery: gallery.length,
      settings: settings.length,
      podiumEntries: podiumEntries.length,
      auditLogs: auditLogs.length,
    },
    campuses,
    // Sem passwordHash: o backup não serve como vazamento de credenciais.
    users,
    matches,
    gallery,
    settings,
    podiumEntries,
    auditLogs,
  };
  writeFileSync(file, JSON.stringify(data, null, 2), "utf8");

  const finished = matches.filter((match) => match.status === "finished").length;
  console.log("[backup] gravado em " + file);
  console.log(
    "[backup] " +
      campuses.length + " delegações, " +
      users.length + " usuários, " +
      matches.length + " partidas (" + finished + " encerradas), " +
      gallery.length + " imagens, " +
      settings.length + " configurações, " +
      podiumEntries.length + " pódios manuais"
  );
} catch (error) {
  console.error("[backup] falha:", error.message ?? error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}

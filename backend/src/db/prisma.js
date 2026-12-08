import { config } from "../config.js";
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

export async function initDb() {
  await prisma.$connect();
  if (config.isSqlite) {
    // WAL permite leituras concorrentes com uma escrita; o busy_timeout evita
    // falhas imediatas quando duas operações disputam o arquivo SQLite.
    await prisma.$queryRawUnsafe("PRAGMA journal_mode = WAL;");
    await prisma.$queryRawUnsafe("PRAGMA busy_timeout = 5000;");
    await prisma.$queryRawUnsafe("PRAGMA foreign_keys = ON;");
  }
  try {
    await prisma.campus.count();
    await prisma.user.count();
  } catch (error) {
    if (error && error.code === "P2021") {
      throw new Error("Banco não inicializado ou migrações pendentes. Rode `npm --prefix backend run db:deploy` e depois `npm --prefix backend run db:seed`.");
    }
    throw error;
  }
}
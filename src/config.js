import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, "..");

// Carrega backend/.env independentemente do diretório de execução.
dotenv.config({ path: path.join(ROOT, ".env") });

// O caminho é relativo a backend/prisma/schema.prisma, como o Prisma espera.
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "file:../data/jaif.db";
}

function toPositiveInt(value, fallback) {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const config = {
  env: process.env.NODE_ENV || "development",
  port: toPositiveInt(process.env.PORT, 3001),
  databaseUrl: process.env.DATABASE_URL,
  isSqlite: String(process.env.DATABASE_URL || "").startsWith("file:"),
  admin: {
    name: (process.env.ADMIN_NAME || "Organização JAIF 2026").trim(),
    email: (process.env.ADMIN_EMAIL || "admin@jaifbaiano.edu.br").trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || "jaif2026",
    defaultPassword: !process.env.ADMIN_PASSWORD,
  },
  sessionTtlMs: toPositiveInt(process.env.SESSION_TTL_HOURS, 8) * 60 * 60 * 1000,
  corsOrigin: (process.env.CORS_ORIGIN || "").trim(),
};

export const isProduction = config.env === "production";
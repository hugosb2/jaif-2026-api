import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, "..");

function toPositiveInt(value, fallback) {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const config = {
  env: process.env.NODE_ENV || "development",
  port: toPositiveInt(process.env.PORT, 3001),
  dataDir: process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, "data"),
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

import express from "express";
import fs from "node:fs";
import path from "node:path";
import { config, isProduction, ROOT } from "./config.js";
import { ApiError } from "./http.js";
import { admin, requireAuth } from "./auth.js";
import { initDb } from "./db.js";
import { authRouter } from "./routes/auth.js";
import { publicRouter } from "./routes/public.js";
import { adminRouter } from "./routes/admin.js";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(express.json({ limit: "100kb" }));

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Cache-Control", "no-store");
  if (config.corsOrigin) {
    res.setHeader("Access-Control-Allow-Origin", config.corsOrigin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,PUT,DELETE,OPTIONS");
    res.setHeader("Vary", "Origin");
    if (req.method === "OPTIONS") return res.status(204).end();
  }
  return next();
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", edition: "JAIF 2026", env: config.env });
});
app.use("/api/public", publicRouter);
app.use("/api/auth", authRouter);
app.use("/api/admin", requireAuth, adminRouter);

const distDir = path.join(ROOT, "..", "frontend", "dist");
const indexFile = path.join(distDir, "index.html");
if (isProduction && fs.existsSync(indexFile)) {
  app.use(express.static(distDir, { index: false, maxAge: "1h" }));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) return next();
    return res.sendFile(indexFile);
  });
}

app.use("/api", (req, res) => {
  res.status(404).json({ error: "Recurso não encontrado.", details: [] });
});

app.use((error, req, res, next) => {
  if (error instanceof ApiError) {
    return res.status(error.status).json({ error: error.message, details: error.details });
  }
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "JSON inválido na requisição.", details: [] });
  }
  console.error("[api] erro inesperado:", error);
  return res.status(500).json({ error: "Erro interno do servidor.", details: [] });
});

await initDb();

app.listen(config.port, () => {
  console.log("[api] JAIF 2026 ouvindo em http://localhost:" + config.port);
  console.log("[api] administrador configurado: " + admin.email);
  if (config.admin.defaultPassword) {
    console.warn("[api] AVISO: defina ADMIN_PASSWORD no arquivo .env antes de publicar.");
  }
});

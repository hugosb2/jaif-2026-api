import express from "express";
import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { securityHeaders } from "./middlewares/security.js";
import { errorHandler, notFound } from "./middlewares/error.js";
import { requireAuth } from "./middlewares/auth.js";
import { authRouter } from "./routes/auth.routes.js";
import { publicRouter } from "./routes/public.routes.js";
import { adminRouter } from "./routes/admin.routes.js";

export function createApp({ staticDir } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  // A galeria envia a imagem embutida (data URL): esse prefixo aceita um corpo
  // maior antes do parser padrão, que continua valendo para o resto da API.
  app.use("/api/admin/gallery", express.json({ limit: "6mb" }));
  app.use(express.json({ limit: "100kb" }));
  app.use(securityHeaders);

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", edition: "JAIF 2026", env: config.env });
  });
  app.use("/api/public", publicRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/admin", requireAuth, adminRouter);

  if (staticDir) {
    const indexFile = path.join(staticDir, "index.html");
    if (fs.existsSync(indexFile)) {
      app.use(express.static(staticDir, { index: false, maxAge: "1h" }));
      app.get("*", (req, res, next) => {
        if (req.path === "/api" || req.path.startsWith("/api/")) return next();
        return res.sendFile(indexFile);
      });
    }
  }

  app.use("/api", notFound);
  app.use(errorHandler);

  return app;
}
import path from "node:path";
import { config, isProduction, ROOT } from "./config.js";
import { admin } from "./auth.js";
import { initDb } from "./db.js";
import { createApp } from "./app.js";

const staticDir = isProduction ? path.join(ROOT, "..", "frontend", "dist") : null;
const app = createApp({ staticDir });

await initDb();

app.listen(config.port, () => {
  console.log("[api] JAIF 2026 ouvindo em http://localhost:" + config.port);
  console.log("[api] administrador configurado: " + admin.email);
  if (config.admin.defaultPassword) {
    console.warn("[api] AVISO: defina ADMIN_PASSWORD no arquivo .env antes de publicar.");
  }
});

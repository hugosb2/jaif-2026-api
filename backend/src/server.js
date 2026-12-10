import path from "node:path";
import { config, isProduction, ROOT } from "./config.js";
import { ensureBootstrapAdmin } from "./auth/bootstrap.js";
import { initDb, prisma } from "./db/prisma.js";
import { createApp } from "./app.js";

const staticDir = isProduction ? path.join(ROOT, "..", "frontend", "dist") : null;
const app = createApp({ staticDir });

await initDb();
const bootstrap = await ensureBootstrapAdmin();

const server = app.listen(config.port, "127.0.0.1", () => {
    console.log("[api] JAIF 2026 ouvindo em http://localhost:" + config.port);
  console.log("[api] banco conectado (" + (config.isSqlite ? "SQLite" : "PostgreSQL") + ")");
  if (bootstrap) {
    console.log("[api] administrador inicial criado: " + bootstrap.email);
    if (config.admin.defaultPassword) {
      console.warn("[api] AVISO: defina ADMIN_PASSWORD no arquivo .env antes de publicar.");
    }
  } else {
    console.log("[api] autenticação: usuários gerenciados pelo banco");
  }
});

let shuttingDown = false;
function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log("[api] " + signal + " recebido, encerrando...");
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  server.closeIdleConnections?.();
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
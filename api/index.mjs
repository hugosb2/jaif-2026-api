import { createApp } from "../backend/src/app.js";
import { ensureBootstrapAdmin } from "../backend/src/auth/bootstrap.js";
import { initDb } from "../backend/src/db/prisma.js";

const app = createApp();
let readyPromise = null;
function ready() {
  if (!readyPromise) {
    readyPromise = (async () => {
      await initDb();
      await ensureBootstrapAdmin();
    })().catch((error) => {
      readyPromise = null;
      throw error;
    });
  }
  return readyPromise;
}

export default async function handler(req, res) {
  try {
    await ready();
  } catch (error) {
    console.error("[api] falha ao inicializar o banco:", error);
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "Banco de dados indisponível." }));
    return;
  }
  return app(req, res);
}
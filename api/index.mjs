import { createApp } from "../backend/src/app.js";
import { flush, initDb } from "../backend/src/db.js";

const app = createApp();
let ready = null;

function ensureDatabase() {
  if (!ready) ready = initDb();
  return ready;
}

export default async function handler(req, res) {
  try {
    await ensureDatabase();
    await new Promise((resolve, reject) => {
      res.on("finish", resolve);
      res.on("close", resolve);
      try {
        app(req, res);
      } catch (error) {
        reject(error);
      }
    });
    await flush();
  } catch (error) {
    console.error("[api] falha ao processar requisição:", error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ error: "Erro interno do servidor.", details: [] }));
    }
  }
}

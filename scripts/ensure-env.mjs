// Cria backend/.env a partir de .env.example quando ele ainda não existe.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const target = path.join(root, ".env");
const example = path.join(root, ".env.example");

// O SQLite fica em backend/data; garante a pasta mesmo em um clone limpo.
fs.mkdirSync(path.join(root, "data"), { recursive: true });

if (!fs.existsSync(target) && fs.existsSync(example)) {
  fs.copyFileSync(example, target);
  console.log("[env] backend/.env criado a partir de backend/.env.example");
}
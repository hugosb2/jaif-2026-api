import { config } from "../config.js";
import { prisma } from "../db/prisma.js";
import { hashPassword } from "./password.js";

// Na primeira execução (ou após a migração para usuários no banco), cria o
// administrador definido no .env. Depois disso, a gestão é feita pelo painel.
export async function ensureBootstrapAdmin() {
  const total = await prisma.user.count();
  if (total > 0) return null;
  try {
    return await prisma.user.create({
      data: {
        name: config.admin.name,
        email: config.admin.email,
        passwordHash: hashPassword(config.admin.password),
        role: "admin",
        active: true,
      },
    });
  } catch (error) {
    if (error && error.code === "P2002") return null;
    throw error;
  }
}

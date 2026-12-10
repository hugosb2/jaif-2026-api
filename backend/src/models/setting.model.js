import { prisma } from "../db/prisma.js";

export async function get(key) {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row ? row.value : null;
}

export function set(key, value) {
  return prisma.setting.upsert({
    where: { key },
    create: { key, value },
    update: { value },
  });
}

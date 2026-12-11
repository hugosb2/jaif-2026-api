import { prisma } from "../db/prisma.js";

// Uma linha por (modalidade, colocação, equipe). Não há @@unique: ao informar
// uma colocação, a aplicação remove antes a linha que conflita, pois o pódio
// manual aceita uma equipe por colocação e uma colocação por equipe na prova.
export function list() {
  return prisma.podiumEntry.findMany({ orderBy: [{ sport: "asc" }, { position: "asc" }] });
}

export async function counts() {
  const rows = await prisma.podiumEntry.findMany();
  const map = new Map();
  for (const row of rows) {
    const key = row.sport + "|" + row.position;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return map;
}

// Registra (ou corrige) a equipe de uma colocação digitada pela organização;
// devolve quantas linhas antigas foram substituídas.
export async function setEntry({ sport, position, campus }) {
  const conflicts = await prisma.podiumEntry.findMany({
    where: { OR: [{ sport, position }, { campus }] },
  });
  const remove = conflicts.map((row) => row.id);
  await prisma.$transaction([
    prisma.podiumEntry.deleteMany({ where: { id: { in: remove } } }),
    prisma.podiumEntry.create({ data: { sport, position, campus } }),
  ]);
  return { removed: remove.length };
}

// Troca tudo o que uma delegação tinha no pódio manual de uma vez.
export function replace(campus, entries) {
  const data = entries.map((entry) => ({
    sport: entry.sport,
    position: entry.position,
    campus,
  }));
  return prisma.$transaction([
    prisma.podiumEntry.deleteMany({ where: { campus } }),
    ...(data.length ? [prisma.podiumEntry.createMany({ data })] : []),
  ]);
}

export function removeBySport(sport) {
  return prisma.podiumEntry.deleteMany({ where: { sport } });
}

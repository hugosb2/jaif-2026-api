import { prisma } from "../db/prisma.js";

const DAY_ORDER = { "09/12": 0, "10/12": 1, "11/12": 2 };

export function compareMatches(a, b) {
  const dayDelta = (DAY_ORDER[a.day] ?? 9) - (DAY_ORDER[b.day] ?? 9);
  if (dayDelta !== 0) return dayDelta;
  return String(a.time).localeCompare(String(b.time), "pt-BR") || a.id - b.id;
}

export async function list() {
  const matches = await prisma.match.findMany();
  return matches.sort(compareMatches);
}

export function findById(id) {
  return prisma.match.findUnique({ where: { id } });
}

export function create(values) {
  return prisma.match.create({ data: values });
}

export function update(id, values) {
  return prisma.match.update({ where: { id }, data: values });
}

export async function remove(id) {
  const result = await prisma.match.deleteMany({ where: { id } });
  return result.count > 0;
}

export function recent(limit = 5) {
  return prisma.match.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export function count() {
  return prisma.match.count();
}
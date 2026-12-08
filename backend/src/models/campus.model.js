import { prisma } from "../db/prisma.js";
import { collator, normalizedKey } from "../utils/text.js";

export function campusNameKey(name) {
  return normalizedKey(name);
}

export async function list() {
  const campuses = await prisma.campus.findMany();
  return campuses.sort((a, b) => collator.compare(a.name, b.name));
}

export function findById(id) {
  return prisma.campus.findUnique({ where: { id } });
}

export function findByName(name, exceptId) {
  return prisma.campus.findFirst({
    where: {
      nameKey: normalizedKey(name),
      ...(exceptId ? { id: { not: exceptId } } : {}),
    },
  });
}

export function create({ name, status }) {
  return prisma.campus.create({
    data: { name, nameKey: normalizedKey(name), status },
  });
}

export function update(id, { name, status }) {
  return prisma.campus.update({
    where: { id },
    data: { name, nameKey: normalizedKey(name), status },
  });
}

export async function remove(id) {
  const result = await prisma.campus.deleteMany({ where: { id } });
  return result.count > 0;
}

export function setStanding(id, { gold, silver, bronze }) {
  return prisma.campus.update({
    where: { id },
    data: { gold, silver, bronze },
  });
}

export async function standings() {
  const campuses = await prisma.campus.findMany({
    where: {
      OR: [{ gold: { gt: 0 } }, { silver: { gt: 0 } }, { bronze: { gt: 0 } }],
    },
  });
  return campuses.sort(
    (a, b) =>
      b.gold - a.gold ||
      b.silver - a.silver ||
      b.bronze - a.bronze ||
      collator.compare(a.name, b.name)
  );
}

export async function medalTotals() {
  const totals = await prisma.campus.aggregate({
    _sum: { gold: true, silver: true, bronze: true },
  });
  return {
    gold: totals._sum.gold || 0,
    silver: totals._sum.silver || 0,
    bronze: totals._sum.bronze || 0,
  };
}

export function count() {
  return prisma.campus.count();
}
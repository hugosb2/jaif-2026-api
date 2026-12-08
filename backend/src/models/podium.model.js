import { prisma } from "../db/prisma.js";
import { collator, normalizedKey } from "../utils/text.js";

export async function list() {
  const podiums = await prisma.podium.findMany({ include: { campus: true } });
  return podiums.sort(
    (a, b) =>
      collator.compare(a.modality, b.modality) ||
      a.position - b.position ||
      a.id - b.id
  );
}

export function findByModalityPosition(modality, position) {
  const key = normalizedKey(modality);
  return prisma.podium.findUnique({
    where: { modalityKey_position: { modalityKey: key, position } },
    include: { campus: true },
  });
}

export function findById(id) {
  return prisma.podium.findUnique({ where: { id }, include: { campus: true } });
}

export function upsert({ modality, position, campusId, members }) {
  const key = normalizedKey(modality);
  const membersText = members && members.length ? members.join("\n") : null;
  return prisma.podium.upsert({
    where: { modalityKey_position: { modalityKey: key, position } },
    update: { modality, campusId, members: membersText },
    create: { modality, modalityKey: key, position, campusId, members: membersText },
    include: { campus: true },
  });
}

export async function remove(id) {
  const result = await prisma.podium.deleteMany({ where: { id } });
  return result.count > 0;
}

export function count() {
  return prisma.podium.count();
}
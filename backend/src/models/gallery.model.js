import { prisma } from "../db/prisma.js";

export function list() {
  return prisma.galleryImage.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }] });
}

export function findById(id) {
  return prisma.galleryImage.findUnique({ where: { id } });
}

export function create({ title, caption, mimeType, dataUrl, width, height }) {
  return prisma.galleryImage.create({
    data: { title, caption: caption || null, mimeType, dataUrl, width, height },
  });
}

export async function remove(id) {
  const result = await prisma.galleryImage.deleteMany({ where: { id } });
  return result.count > 0;
}

export function count() {
  return prisma.galleryImage.count();
}

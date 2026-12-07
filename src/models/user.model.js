import { prisma } from "../db/prisma.js";

export const UserModel = {
  list() {
    return prisma.user.findMany({ orderBy: [{ role: "asc" }, { name: "asc" }] });
  },

  findById(id) {
    return prisma.user.findUnique({ where: { id } });
  },

  findByEmail(email) {
    const normalized = String(email || "").trim().toLowerCase();
    if (!normalized) return null;
    return prisma.user.findUnique({ where: { email: normalized } });
  },

  create(data) {
    return prisma.user.create({ data });
  },

  update(id, data) {
    return prisma.user.update({ where: { id }, data });
  },

  remove(id) {
    return prisma.user.delete({ where: { id } });
  },

  countActiveAdmins() {
    return prisma.user.count({ where: { role: "admin", active: true } });
  },

  touchLogin(id) {
    return prisma.user.update({ where: { id }, data: { lastLoginAt: new Date() } });
  },
};

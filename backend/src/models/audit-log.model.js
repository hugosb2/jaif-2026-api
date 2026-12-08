import { prisma } from "../db/prisma.js";

const MAX_LIMIT = 200;

export const AuditLogModel = {
  create(data) {
    return prisma.auditLog.create({ data });
  },

  list({ limit = 60, beforeId = null } = {}) {
    const take = Math.min(Math.max(Number(limit) || 60, 1), MAX_LIMIT);
    return prisma.auditLog.findMany({
      where: {
        userRole: "editor",
        ...(beforeId ? { id: { lt: beforeId } } : {}),
      },
      orderBy: { id: "desc" },
      take,
    });
  },
};

import { AuditLogModel } from "../models/audit-log.model.js";

function metadataText(metadata) {
  if (!metadata) return null;
  try {
    return JSON.stringify(metadata).slice(0, 4000);
  } catch {
    return null;
  }
}

async function save(user, req, entry) {
  if (!user || user.role !== "editor") return;
  const summary = String(entry.summary || "").trim().slice(0, 500);
  if (!summary) return;
  try {
    await AuditLogModel.create({
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      userRole: user.role,
      action: entry.action,
      entity: entry.entity,
      entityId: Number.isInteger(entry.entityId) ? entry.entityId : null,
      summary,
      metadata: metadataText(entry.metadata),
      ip: req?.ip || req?.socket?.remoteAddress || null,
    });
  } catch (error) {
    console.error("[audit] Não foi possível registrar a atividade:", error);
  }
}

export function recordAudit(req, entry) {
  return save(req?.user, req, entry);
}

export function recordUserAudit(user, req, entry) {
  return save(user, req, entry);
}

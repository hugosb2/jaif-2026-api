function iso(value) {
  if (!value) return null;
  if (typeof value === "string") return value;
  return value.toISOString();
}

function parseMetadata(value) {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export function auditLogView(log) {
  return {
    id: log.id,
    userId: log.userId,
    userName: log.userName,
    userEmail: log.userEmail,
    userRole: log.userRole,
    action: log.action,
    entity: log.entity,
    entityId: log.entityId,
    summary: log.summary,
    metadata: parseMetadata(log.metadata),
    ip: log.ip,
    createdAt: iso(log.createdAt),
  };
}

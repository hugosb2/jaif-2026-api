import { AuditLogModel } from "../../models/audit-log.model.js";
import { auditLogView } from "../../views/audit-log.view.js";
import { ApiError } from "../../utils/http.js";

export async function index(req, res) {
  const rawLimit = req.query.limit;
  const limit = rawLimit === undefined ? 60 : Number(rawLimit);
  if (!Number.isInteger(limit) || limit < 1 || limit > 200) {
    throw new ApiError(400, "Limite de registros inválido.");
  }
  let beforeId = null;
  if (req.query.before !== undefined) {
    beforeId = Number(req.query.before);
    if (!Number.isInteger(beforeId) || beforeId < 1) {
      throw new ApiError(400, "Referência de paginação inválida.");
    }
  }
  const logs = await AuditLogModel.list({ limit, beforeId });
  res.json({
    logs: logs.map(auditLogView),
    nextCursor: logs.length === limit ? logs[logs.length - 1].id : null,
  });
}

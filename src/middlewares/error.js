import { ApiError } from "../utils/http.js";

export function notFound(req, res) {
  res.status(404).json({ error: "Recurso não encontrado.", details: [] });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof ApiError) {
    return res.status(error.status).json({ error: error.message, details: error.details });
  }
  if (error.type === "entity.parse.failed" || error.status === 400 || error.statusCode === 400) {
    return res.status(400).json({ error: "JSON inválido na requisição.", details: [] });
  }
  if (error.code === "P2002") {
    return res.status(409).json({ error: "Já existe um registro com esses dados.", details: [] });
  }
  if (error.code === "P2003") {
    return res.status(400).json({ error: "Referência inválida para outro registro.", details: [] });
  }
  if (error.code === "P2025") {
    return res.status(404).json({ error: "Registro não encontrado.", details: [] });
  }
  console.error("[api] erro inesperado:", error);
  return res.status(500).json({ error: "Erro interno do servidor.", details: [] });
}
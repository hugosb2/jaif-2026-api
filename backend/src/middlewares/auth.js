import { readSession } from "../auth/session.js";
import { UserModel } from "../models/user.model.js";
import { ApiError } from "../utils/http.js";

export function requireAuth(req, res, next) {
  const session = readSession(req);
  if (!session) return next(new ApiError(401, "Sessão expirada. Entre novamente."));
  UserModel.findById(session.sub)
    .then((user) => {
      if (!user || !user.active) {
        return next(new ApiError(401, "Sessão expirada. Entre novamente."));
      }
      req.user = user;
      return next();
    })
    .catch(next);
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return next(new ApiError(403, "Apenas administradores podem gerenciar usuários."));
  }
  return next();
}

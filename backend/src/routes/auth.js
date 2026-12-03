import { Router } from "express";
import { asyncHandler, readBody, trimmed, ApiError } from "../http.js";
import {
  admin,
  authenticate,
  clearAttempts,
  clearSessionCookie,
  createSession,
  currentAdmin,
  destroySession,
  registerAttempt,
  sessionCookie,
  sessionToken,
} from "../auth.js";

export const authRouter = Router();

authRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    if (!registerAttempt(ip)) {
      throw new ApiError(429, "Muitas tentativas de acesso. Aguarde alguns minutos.");
    }
    const body = readBody(req);
    const details = [];
    const email = trimmed(body.email, "E-mail", details, { min: 5, max: 120 });
    const password = trimmed(body.password, "Senha", details, { min: 6, max: 200 });
    if (details.length) {
      throw new ApiError(400, "Informe e-mail e senha para entrar.", details);
    }
    const found = authenticate(email, password);
    if (!found) {
      throw new ApiError(401, "E-mail ou senha incorretos.");
    }
    clearAttempts(ip);
    const token = createSession(found);
    res.setHeader("Set-Cookie", sessionCookie(token));
    res.json({ admin: found });
  })
);

authRouter.get(
  "/me",
  asyncHandler(async (req, res) => {
    const found = currentAdmin(req);
    if (!found) throw new ApiError(401, "Sessão expirada. Entre novamente.");
    res.json({ admin: found });
  })
);

authRouter.post(
  "/logout",
  asyncHandler(async (req, res) => {
    destroySession(sessionToken(req));
    res.setHeader("Set-Cookie", clearSessionCookie());
    res.status(204).end();
  })
);

export { admin };

import { ApiError, emailField, passwordField, readBody } from "../utils/http.js";
import { clearAttempts, clearSessionCookie, createSession, registerAttempt, sessionCookie } from "../auth/session.js";
import { DUMMY_PASSWORD_HASH, verifyPassword } from "../auth/password.js";
import { UserModel } from "../models/user.model.js";
import { userView } from "../views/user.view.js";
import { recordUserAudit } from "../services/audit.js";

export async function login(req, res) {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  if (!registerAttempt(ip)) {
    throw new ApiError(429, "Muitas tentativas de acesso. Aguarde alguns minutos.");
  }
  const body = readBody(req);
  const details = [];
  const email = emailField(body.email, "E-mail", details);
  const password = passwordField(body.password, "Senha", details, { required: true, min: 1, max: 200 });
  if (details.length) {
    throw new ApiError(400, "Informe e-mail e senha para entrar.", details);
  }
  const found = await UserModel.findByEmail(email);
  const valid = verifyPassword(password, found ? found.passwordHash : DUMMY_PASSWORD_HASH);
  if (!found || !found.active || !valid) {
    throw new ApiError(401, "E-mail ou senha incorretos.");
  }
  clearAttempts(ip);
  const user = await UserModel.touchLogin(found.id);
  await recordUserAudit(user, req, {
    action: "login",
    entity: "session",
    summary: "Entrou no painel administrativo",
    metadata: { userAgent: req.get("user-agent") || null },
  });
  res.setHeader("Set-Cookie", sessionCookie(createSession(user)));
  res.json({ admin: userView(user) });
}

export async function me(req, res) {
  res.json({ admin: userView(req.user) });
}

export async function logout(req, res) {
  res.setHeader("Set-Cookie", clearSessionCookie());
  res.status(204).end();
}

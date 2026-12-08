import crypto from "node:crypto";
import { config, isProduction } from "../config.js";

const COOKIE_NAME = "jaif_session";
const MAX_ATTEMPTS = 10;
const ATTEMPT_WINDOW_MS = 10 * 60 * 1000;

const attempts = new Map();

const sessionSecret = process.env.SESSION_SECRET
  ? crypto.createHash("sha256").update(process.env.SESSION_SECRET).digest()
  : crypto.createHash("sha256").update("jaif-session:" + config.admin.password).digest();

function signSessionPayload(payload) {
  return crypto.createHmac("sha256", sessionSecret).update(payload).digest("base64url");
}

export function createSession(user) {
  const payload = Buffer.from(
    JSON.stringify({ sub: user.id, exp: Date.now() + config.sessionTtlMs })
  ).toString("base64url");
  return payload + "." + signSessionPayload(payload);
}

export function parseCookies(header) {
  const cookies = {};
  if (!header || typeof header !== "string") return cookies;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(value);
    } catch {
      cookies[key] = value;
    }
  }
  return cookies;
}

export function sessionToken(req) {
  return parseCookies(req.headers.cookie)[COOKIE_NAME] || "";
}

// Valida a assinatura e o prazo do cookie. O usuário em si é carregado do
// banco pelo middleware, para que desativações e mudanças de perfil valham
// imediatamente.
export function readSession(req) {
  const token = sessionToken(req);
  if (!token) return null;
  const separator = token.lastIndexOf(".");
  if (separator <= 0) return null;
  const payload = token.slice(0, separator);
  const given = Buffer.from(token.slice(separator + 1));
  const wanted = Buffer.from(signSessionPayload(payload));
  if (given.length !== wanted.length || !crypto.timingSafeEqual(given, wanted)) return null;
  let data;
  try {
    data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (
    !data ||
    !Number.isInteger(data.sub) ||
    data.sub <= 0 ||
    typeof data.exp !== "number" ||
    data.exp <= Date.now()
  ) {
    return null;
  }
  return { sub: data.sub };
}

export function sessionCookie(token) {
  const sameSite = config.corsOrigin && isProduction ? "None" : "Lax";
  const parts = [
    COOKIE_NAME + "=" + encodeURIComponent(token),
    "Path=/",
    "HttpOnly",
    "SameSite=" + sameSite,
    "Max-Age=" + Math.floor(config.sessionTtlMs / 1000),
  ];
  if (isProduction) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookie() {
  const sameSite = config.corsOrigin && isProduction ? "None" : "Lax";
  const parts = [COOKIE_NAME + "=", "Path=/", "HttpOnly", "SameSite=" + sameSite, "Max-Age=0"];
  if (isProduction) parts.push("Secure");
  return parts.join("; ");
}

export function registerAttempt(ip) {
  const key = ip || "unknown";
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + ATTEMPT_WINDOW_MS });
    return true;
  }
  entry.count += 1;
  return entry.count <= MAX_ATTEMPTS;
}

export function clearAttempts(ip) {
  attempts.delete(ip || "unknown");
}

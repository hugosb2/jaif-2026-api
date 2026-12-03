import crypto from "node:crypto";
import { config, isProduction } from "./config.js";
import { ApiError } from "./http.js";

const COOKIE_NAME = "jaif_session";
const MAX_ATTEMPTS = 10;
const ATTEMPT_WINDOW_MS = 10 * 60 * 1000;

const salt = crypto.randomBytes(16);
const expectedHash = crypto.scryptSync(config.admin.password, salt, 64);
const sessions = new Map();
const attempts = new Map();

export const admin = {
  id: 1,
  name: config.admin.name,
  email: config.admin.email,
};

export function verifyPassword(candidate) {
  if (typeof candidate !== "string" || candidate.length === 0) return false;
  const digest = crypto.scryptSync(candidate, salt, 64);
  return crypto.timingSafeEqual(digest, expectedHash);
}

export function authenticate(email, password) {
  const normalized = String(email || "").trim().toLowerCase();
  if (normalized !== admin.email) {
    verifyPassword(String(password || ""));
    return null;
  }
  if (!verifyPassword(String(password || ""))) return null;
  return admin;
}

export function createSession(adminUser) {
  const token = crypto.randomBytes(32).toString("base64url");
  sessions.set(token, { adminId: adminUser.id, expiresAt: Date.now() + config.sessionTtlMs });
  return token;
}

export function destroySession(token) {
  if (token) sessions.delete(token);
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
    cookies[key] = decodeURIComponent(value);
  }
  return cookies;
}

export function sessionToken(req) {
  return parseCookies(req.headers.cookie)[COOKIE_NAME] || "";
}

export function currentAdmin(req) {
  const token = sessionToken(req);
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  return session.adminId === admin.id ? admin : null;
}

export function requireAuth(req, res, next) {
  if (!currentAdmin(req)) {
    return next(new ApiError(401, "Sessão expirada. Entre novamente."));
  }
  return next();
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
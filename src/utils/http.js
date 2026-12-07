export class ApiError extends Error {
  constructor(status, message, details = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

export function readBody(req) {
  const body = req.body;
  if (body === undefined || body === null || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError(400, "Corpo da requisição inválido.");
  }
  return body;
}

export function parseId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, "Identificador inválido.");
  }
  return id;
}

export function trimmed(value, label, details, { min = 2, max = 80, required = true } = {}) {
  if (value === undefined || value === null) {
    if (required) details.push(label + " é obrigatório.");
    return required ? undefined : "";
  }
  if (typeof value !== "string") {
    details.push(label + " deve ser um texto.");
    return undefined;
  }
  const clean = value.trim();
  if (!clean) {
    if (required) details.push(label + " é obrigatório.");
    return required ? undefined : "";
  }
  if (clean.length < min) {
    details.push(label + " deve ter pelo menos " + min + " caracteres.");
    return undefined;
  }
  if (clean.length > max) {
    details.push(label + " deve ter no máximo " + max + " caracteres.");
    return undefined;
  }
  return clean;
}

export function oneOf(value, allowed, label, details) {
  if (!allowed.includes(value)) {
    details.push(label + " inválida.");
    return undefined;
  }
  return value;
}

export function integerField(value, label, details, { min = 0, max = 999, nullable = false } = {}) {
  if (value === null || value === "") {
    if (nullable) return null;
    details.push(label + " é obrigatório.");
    return undefined;
  }
  if (typeof value === "string" && value.trim() !== "" && !Number.isNaN(Number(value))) {
    value = Number(value);
  }
  if (!Number.isInteger(value) || value < min || value > max) {
    details.push(label + " deve ser um número inteiro entre " + min + " e " + max + ".");
    return undefined;
  }
  return value;
}

export function timeField(value, label, details) {
  if (typeof value !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value.trim())) {
    details.push(label + " deve estar no formato HH:MM.");
    return undefined;
  }
  return value.trim();
}

export function emailField(value, label, details, { max = 120 } = {}) {
  if (typeof value !== "string") {
    details.push(label + " é obrigatório.");
    return undefined;
  }
  const clean = value.trim().toLowerCase();
  if (!clean) {
    details.push(label + " é obrigatório.");
    return undefined;
  }
  if (clean.length > max) {
    details.push(label + " deve ter no máximo " + max + " caracteres.");
    return undefined;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
    details.push(label + " deve ser um e-mail válido.");
    return undefined;
  }
  return clean;
}

export function passwordField(value, label, details, { required = true, min = 8, max = 200 } = {}) {
  if (value === undefined || value === null || value === "") {
    if (required) details.push(label + " é obrigatória.");
    return undefined;
  }
  if (typeof value !== "string") {
    details.push(label + " deve ser um texto.");
    return undefined;
  }
  if (value.length < min) {
    details.push(label + " deve ter pelo menos " + min + " caracteres.");
    return undefined;
  }
  if (value.length > max) {
    details.push(label + " deve ter no máximo " + max + " caracteres.");
    return undefined;
  }
  return value;
}

export function booleanField(value, label, details, { required = false } = {}) {
  if (value === undefined || value === null) {
    if (required) details.push(label + " é obrigatório.");
    return undefined;
  }
  if (typeof value !== "boolean") {
    details.push(label + " deve ser verdadeiro ou falso.");
    return undefined;
  }
  return value;
}

export function ensureValid(details) {
  if (details.length > 0) {
    throw new ApiError(400, "Não foi possível salvar os dados enviados.", details);
  }
}
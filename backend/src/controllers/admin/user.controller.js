import { UserModel } from "../../models/user.model.js";
import { userView } from "../../views/user.view.js";
import { hashPassword } from "../../auth/password.js";
import {
  ApiError,
  booleanField,
  emailField,
  ensureValid,
  oneOf,
  parseId,
  passwordField,
  readBody,
  trimmed,
} from "../../utils/http.js";

const ROLES = ["admin", "editor"];
const DUPLICATE_MESSAGE = "Já existe um usuário com este e-mail.";

function isDuplicate(error) {
  return Boolean(error && error.code === "P2002");
}

function userValues(body, existing) {
  const merged = {
    name: body.name !== undefined ? body.name : existing?.name,
    email: body.email !== undefined ? body.email : existing?.email,
    role: body.role !== undefined ? body.role : existing?.role || "editor",
    active: body.active !== undefined ? body.active : existing?.active ?? true,
  };
  const details = [];
  const name = trimmed(merged.name, "Nome", details, { min: 2, max: 80 });
  const email = emailField(merged.email, "E-mail", details);
  const role = oneOf(merged.role, ROLES, "Perfil de acesso", details);
  const active = booleanField(merged.active, "Situação do usuário", details, { required: true });
  let password;
  if (body.password !== undefined && body.password !== "") {
    password = passwordField(body.password, "Senha", details, { required: true, min: 8, max: 200 });
  } else if (!existing) {
    details.push("Senha inicial é obrigatória.");
  }
  ensureValid(details);
  return {
    name,
    email,
    role,
    active,
    passwordHash: password ? hashPassword(password) : undefined,
  };
}

export async function index(req, res) {
  const users = await UserModel.list();
  res.json({ users: users.map(userView) });
}

export async function create(req, res) {
  const values = userValues(readBody(req), null);
  const duplicate = await UserModel.findByEmail(values.email);
  if (duplicate) throw new ApiError(409, DUPLICATE_MESSAGE, ["Use outro e-mail para o novo usuário."]);
  try {
    const user = await UserModel.create(values);
    res.status(201).json({ user: userView(user) });
  } catch (error) {
    if (isDuplicate(error)) throw new ApiError(409, DUPLICATE_MESSAGE);
    throw error;
  }
}

export async function update(req, res) {
  const id = parseId(req.params.id);
  const existing = await UserModel.findById(id);
  if (!existing) throw new ApiError(404, "Usuário não encontrado.");
  const values = userValues(readBody(req), existing);

  if (id === req.user.id) {
    if (values.active !== true) throw new ApiError(409, "Você não pode desativar seu próprio acesso.");
    if (values.role !== "admin") throw new ApiError(409, "Você não pode remover seu próprio perfil de administrador.");
  }

  const removesAdmin = existing.role === "admin" && existing.active && (values.role !== "admin" || !values.active);
  if (removesAdmin) {
    const activeAdmins = await UserModel.countActiveAdmins();
    if (activeAdmins <= 1) throw new ApiError(409, "O sistema precisa de pelo menos um administrador ativo.");
  }

  const duplicate = await UserModel.findByEmail(values.email);
  if (duplicate && duplicate.id !== id) throw new ApiError(409, DUPLICATE_MESSAGE, ["Use outro e-mail para este usuário."]);
  try {
    const user = await UserModel.update(id, values);
    res.json({ user: userView(user) });
  } catch (error) {
    if (isDuplicate(error)) throw new ApiError(409, DUPLICATE_MESSAGE);
    throw error;
  }
}

export async function destroy(req, res) {
  const id = parseId(req.params.id);
  if (id === req.user.id) throw new ApiError(409, "Você não pode excluir seu próprio usuário.");
  const existing = await UserModel.findById(id);
  if (!existing) throw new ApiError(404, "Usuário não encontrado.");
  const removesAdmin = existing.role === "admin" && existing.active;
  if (removesAdmin) {
    const activeAdmins = await UserModel.countActiveAdmins();
    if (activeAdmins <= 1) throw new ApiError(409, "O sistema precisa de pelo menos um administrador ativo.");
  }
  await UserModel.remove(id);
  res.status(204).end();
}

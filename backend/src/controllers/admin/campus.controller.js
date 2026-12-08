import * as CampusModel from "../../models/campus.model.js";
import { adminCampus } from "../../views/campus.view.js";
import { ApiError, ensureValid, oneOf, parseId, readBody, trimmed } from "../../utils/http.js";
import { recordAudit } from "../../services/audit.js";

const CAMPUS_STATUS = ["pending", "confirmed", "inactive"];

async function campusValues(body, existing) {
  const merged = {
    name: body.name !== undefined ? body.name : existing?.name,
    status: body.status !== undefined ? body.status : existing?.status,
  };
  const details = [];
  const name = trimmed(merged.name, "Nome do campus", details, { min: 2, max: 80 });
  const status = oneOf(merged.status, CAMPUS_STATUS, "Situação da participação", details);
  ensureValid(details);
  const duplicate = await CampusModel.findByName(name, existing?.id);
  if (duplicate) {
    throw new ApiError(409, "Já existe uma delegação com esse nome.", ["Escolha outro nome para o campus."]);
  }
  return { name, status };
}

export async function index(req, res) {
  const campuses = await CampusModel.list();
  res.json({ campuses: campuses.map(adminCampus) });
}

export async function create(req, res) {
  const values = await campusValues(readBody(req), null);
  const campus = await CampusModel.create(values);
  await recordAudit(req, {
    action: "created",
    entity: "campus",
    entityId: campus.id,
    summary: `Cadastrou a delegação ${campus.name}`,
    metadata: { name: campus.name, status: campus.status },
  });
  res.status(201).json({ campus: adminCampus(campus) });
}

export async function update(req, res) {
  const id = parseId(req.params.id);
  const existing = await CampusModel.findById(id);
  if (!existing) throw new ApiError(404, "Delegação não encontrada.");
  const values = await campusValues(readBody(req), existing);
  const campus = await CampusModel.update(id, values);
  const changes = {};
  if (existing.name !== campus.name) changes.name = { from: existing.name, to: campus.name };
  if (existing.status !== campus.status) changes.status = { from: existing.status, to: campus.status };
  await recordAudit(req, {
    action: "updated",
    entity: "campus",
    entityId: campus.id,
    summary: `Atualizou a delegação ${campus.name}`,
    metadata: { changes },
  });
  res.json({ campus: adminCampus(campus) });
}

export async function destroy(req, res) {
  const id = parseId(req.params.id);
  const existing = await CampusModel.findById(id);
  if (!existing) throw new ApiError(404, "Delegação não encontrada.");
  const removed = await CampusModel.remove(id);
  if (!removed) throw new ApiError(404, "Delegação não encontrada.");
  await recordAudit(req, {
    action: "deleted",
    entity: "campus",
    entityId: existing.id,
    summary: `Excluiu a delegação ${existing.name}`,
    metadata: { name: existing.name, status: existing.status },
  });
  res.status(204).end();
}
import * as CampusModel from "../../models/campus.model.js";
import * as PodiumModel from "../../models/podium.model.js";
import { adminCampus, standingDetail } from "../../views/campus.view.js";
import { podiumView } from "../../views/podium.view.js";
import { ApiError, ensureValid, integerField, parseId, readBody, trimmed } from "../../utils/http.js";
import { recordAudit } from "../../services/audit.js";

const MAX_MEMBERS = 40;
const MAX_MEMBER_LENGTH = 80;

function memberNames(value, details) {
  const raw = Array.isArray(value) ? value : typeof value === "string" ? value.split(/\r?\n/) : null;
  if (raw === null) {
    details.push("Equipe deve ser uma lista de nomes.");
    return undefined;
  }
  const names = raw.map((name) => (typeof name === "string" ? name.trim() : "")).filter(Boolean);
  if (names.length === 0) {
    details.push("Informe pelo menos um nome na equipe.");
    return undefined;
  }
  if (names.length > MAX_MEMBERS) {
    details.push("A equipe pode ter no máximo " + MAX_MEMBERS + " nomes.");
    return undefined;
  }
  if (names.some((name) => name.length > MAX_MEMBER_LENGTH)) {
    details.push("Cada nome da equipe deve ter no máximo " + MAX_MEMBER_LENGTH + " caracteres.");
    return undefined;
  }
  return names;
}

async function podiumValues(body) {
  const details = [];
  const modality = trimmed(body.modality, "Modalidade", details, { min: 2, max: 60 });
  const position = integerField(body.position, "Posição", details, { min: 1, max: 3 });
  const campusId = integerField(body.campusId, "Campus", details, { min: 1, max: Number.MAX_SAFE_INTEGER });
  const members = memberNames(body.members, details);
  ensureValid(details);
  if (!(await CampusModel.findById(campusId))) {
    throw new ApiError(400, "Campus informado não encontrado.", ["Selecione um campus cadastrado."]);
  }
  return { modality, position, campusId, members };
}

export async function standingsIndex(req, res) {
  const campus = await CampusModel.findById(parseId(req.params.id));
  if (!campus) throw new ApiError(404, "Delegação não encontrada.");
  res.json({ standing: standingDetail(campus) });
}

export async function setStanding(req, res) {
  const id = parseId(req.params.id);
  const existing = await CampusModel.findById(id);
  if (!existing) throw new ApiError(404, "Delegação não encontrada.");
  const body = readBody(req);
  const details = [];
  const gold = integerField(body.gold, "Medalhas de ouro", details, { min: 0, max: 999 });
  const silver = integerField(body.silver, "Medalhas de prata", details, { min: 0, max: 999 });
  const bronze = integerField(body.bronze, "Medalhas de bronze", details, { min: 0, max: 999 });
  ensureValid(details);
  const campus = await CampusModel.setStanding(id, { gold, silver, bronze });
  await recordAudit(req, {
    action: "updated",
    entity: "standing",
    entityId: campus.id,
    summary: `Atualizou as medalhas de ${campus.name} (${gold} ouro, ${silver} prata, ${bronze} bronze)`,
    metadata: {
      previous: { gold: existing.gold, silver: existing.silver, bronze: existing.bronze },
      current: { gold, silver, bronze },
    },
  });
  res.json({ standing: standingDetail(campus) });
}

export async function results(req, res) {
  const [campuses, podiums] = await Promise.all([CampusModel.list(), PodiumModel.list()]);
  res.json({ campuses: campuses.map(adminCampus), podiums: podiums.map(podiumView) });
}

export async function podiumsIndex(req, res) {
  const podiums = await PodiumModel.list();
  res.json({ podiums: podiums.map(podiumView) });
}

export async function createPodium(req, res) {
  const values = await podiumValues(readBody(req));
  const existing = await PodiumModel.findByModalityPosition(values.modality, values.position);
  const podium = await PodiumModel.upsert(values);
  const campusName = podium.campus ? podium.campus.name : "campus";
  await recordAudit(req, {
    action: existing ? "updated" : "created",
    entity: "podium",
    entityId: podium.id,
    summary: `${existing ? "Atualizou" : "Registrou"} o ${podium.position}º lugar de ${podium.modality} para ${campusName} (equipe com ${values.members.length} nome(s))`,
    metadata: {
      modality: podium.modality,
      position: podium.position,
      campusId: podium.campusId,
      members: values.members,
      previousCampusId: existing ? existing.campusId : null,
      previousMembers: existing && existing.members ? existing.members.split("\n").filter(Boolean) : [],
    },
  });
  res.status(201).json({ podium: podiumView(podium) });
}

export async function destroyPodium(req, res) {
  const id = parseId(req.params.id);
  const existing = await PodiumModel.findById(id);
  if (!existing) throw new ApiError(404, "Pódio não encontrado.");
  const removed = await PodiumModel.remove(id);
  if (!removed) throw new ApiError(404, "Pódio não encontrado.");
  await recordAudit(req, {
    action: "deleted",
    entity: "podium",
    entityId: existing.id,
    summary: `Removeu o ${existing.position}º lugar de ${existing.modality}${existing.campus ? ` (${existing.campus.name})` : ""}`,
    metadata: {
      modality: existing.modality,
      position: existing.position,
      campusId: existing.campusId,
    },
  });
  res.status(204).end();
}
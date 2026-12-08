import * as CampusModel from "../../models/campus.model.js";
import * as MatchModel from "../../models/match.model.js";
import * as PodiumModel from "../../models/podium.model.js";
import { scoredPodiums } from "../../services/scoring.js";
import { adminCampus, standingDetail } from "../../views/campus.view.js";
import { podiumGroups, podiumMembers } from "../../views/podium.view.js";
import { ApiError, ensureValid, integerField, parseId, readBody, trimmed } from "../../utils/http.js";
import { normalizedKey } from "../../utils/text.js";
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
    details.push("A equipe pode ter no mÃ¡ximo " + MAX_MEMBERS + " nomes.");
    return undefined;
  }
  if (names.some((name) => name.length > MAX_MEMBER_LENGTH)) {
    details.push("Cada nome da equipe deve ter no mÃ¡ximo " + MAX_MEMBER_LENGTH + " caracteres.");
    return undefined;
  }
  return names;
}

async function podiumValues(body) {
  const details = [];
  const modality = trimmed(body.modality, "Modalidade", details, { min: 2, max: 60 });
  const position =
    body.position === undefined || body.position === ""
      ? undefined
      : integerField(body.position, "PosiÃ§Ã£o", details, { min: 1, max: 3 });
  const campusId = integerField(body.campusId, "Campus", details, { min: 1, max: Number.MAX_SAFE_INTEGER });
  const members = memberNames(body.members, details);
  ensureValid(details);
  if (!(await CampusModel.findById(campusId))) {
    throw new ApiError(400, "Campus informado nÃ£o encontrado.", ["Selecione um campus cadastrado."]);
  }
  return { modality, position, campusId, members };
}

async function groupedPodiums() {
  const [podiums, matches, campuses] = await Promise.all([
    PodiumModel.list(),
    MatchModel.list(),
    CampusModel.list(),
  ]);
  const idByName = {};
  for (const campus of campuses) idByName[campus.name] = campus.id;
  const scored = scoredPodiums(matches, podiums).map((podium) => ({
    ...podium,
    places: podium.places.map((place) => ({
      ...place,
      campusId: place.campusId ?? idByName[place.campus] ?? null,
    })),
  }));
  return podiumGroups(scored, podiumMembers(podiums));
}

export async function standingsIndex(req, res) {
  const id = parseId(req.params.id);
  const campus = await CampusModel.findById(id);
  if (!campus) throw new ApiError(404, "DelegaÃ§Ã£o nÃ£o encontrada.");
  const medals = (await groupedPodiums())
    .flatMap((group) => group.places.map((place) => ({ ...place, modality: group.label })))
    .filter((place) => place.campusId === campus.id);
  const counter = { gold: 0, silver: 0, bronze: 0 };
  for (const place of medals) {
    if (place.position === 1) counter.gold += 1;
    if (place.position === 2) counter.silver += 1;
    if (place.position === 3) counter.bronze += 1;
  }
  res.json({ standing: { ...standingDetail({ ...campus, ...counter }), medals } });
}

// O quadro de medalhas Ã© derivado do placar; nÃ£o hÃ¡ mais como editar nÃºmeros soltos.
export async function setStanding(req, res) {
  throw new ApiError(
    409,
    "O quadro de medalhas agora Ã© calculado automaticamente pelo placar das partidas.",
    ["Corrija o placar em Placares; ouro, prata e bronze sÃ£o atualizados sozinhos."]
  );
}

export async function results(req, res) {
  const [campuses, podiums] = await Promise.all([CampusModel.list(), groupedPodiums()]);
  res.json({ campuses: campuses.map(adminCampus), podiums });
}

export async function podiumsIndex(req, res) {
  res.json({ podiums: await groupedPodiums() });
}

// Salva sÃ³ os nomes da equipe de um pÃ³dio jÃ¡ calculado pelo placar. Com
// "position", registra o pÃ³dio de uma modalidade que o placar nÃ£o decide.
// Salva só os nomes da equipe de um pódio já calculado pelo placar. Com
// "position", registra o pódio de uma modalidade que o placar não decide.
export async function createPodium(req, res) {
  const values = await podiumValues(readBody(req));
  const campus = await CampusModel.findById(values.campusId);
  const [podiums, matches] = await Promise.all([PodiumModel.list(), MatchModel.list()]);
  const computed = scoredPodiums(matches, podiums);
  const manual = values.position !== undefined;
  const key = normalizedKey(values.modality);
  const target = computed.find(
    (podium) => normalizedKey(podium.sport || "") === key || normalizedKey(podium.modality || "") === key
  );
  const seat = target
    ? target.places.find((place) => place.campusId === values.campusId || place.campus === campus.name)
    : null;
  if (!manual && !target) {
    throw new ApiError(400, "Pódio não encontrado no placar.", [
      "Esta modalidade ainda não tem pódio definido pelo placar. Registre o resultado pelo painel de Placares.",
    ]);
  }
  if (!manual && !seat) {
    throw new ApiError(400, "Este campus não está no pódio do placar.", [
      "Só é possível salvar a equipe de um campus que ficou em 1º, 2º ou 3º lugar no placar.",
    ]);
  }
  const modality = manual ? values.modality : target.sport || target.modality;
  const position = manual ? values.position : seat.position;
  const existing = await PodiumModel.findByModalityPosition(modality, position);
  const podium = await PodiumModel.upsert({
    modality,
    position,
    campusId: values.campusId,
    members: values.members,
  });
  await recordAudit(req, {
    action: existing ? "updated" : "created",
    entity: "podium",
    entityId: podium.id,
    summary: `${existing ? "Atualizou" : "Registrou"} a equipe de ${podium.modality} para ${podium.campus.name} (${values.members.length} nome(s))`,
    metadata: {
      modality: podium.modality,
      position: podium.position,
      campusId: podium.campusId,
      members: values.members,
      source: manual ? "manual" : "placar",
    },
  });
  res.status(existing ? 200 : 201).json({ podium });
}

export async function destroyPodium(req, res) {
  const id = parseId(req.params.id);
  const existing = await PodiumModel.findById(id);
  if (!existing) throw new ApiError(404, "PÃ³dio nÃ£o encontrado.");
  const removed = await PodiumModel.remove(id);
  if (!removed) throw new ApiError(404, "PÃ³dio nÃ£o encontrado.");
  await recordAudit(req, {
    action: "deleted",
    entity: "podium",
    entityId: existing.id,
    summary: `Removeu a equipe de ${existing.modality}${existing.campus ? ` (${existing.campus.name})` : ""}`,
    metadata: {
      modality: existing.modality,
      position: existing.position,
      campusId: existing.campusId,
    },
  });
  res.status(204).end();
}
import { Router } from "express";
import {
  adminCampus,
  campusNameTaken,
  createCampus,
  createMatch,
  deleteCampus,
  deleteMatch,
  deletePodium,
  findCampus,
  findMatch,
  listCampuses,
  listMatches,
  listPodiums,
  setStanding,
  summary,
  updateCampus,
  updateMatch,
  upsertPodium,
} from "../db.js";
import { ApiError, asyncHandler, ensureValid, integerField, oneOf, parseId, readBody, timeField, trimmed } from "../http.js";

export const adminRouter = Router();

const DAYS = ["09/11", "10/11", "11/11"];
const MATCH_STATUS = ["scheduled", "live", "finished", "cancelled"];
const CAMPUS_STATUS = ["pending", "confirmed", "inactive"];

function matchValues(body, existing) {
  const merged = {
    day: body.day !== undefined ? body.day : existing?.day,
    time: body.time !== undefined ? body.time : existing?.time,
    sport: body.sport !== undefined ? body.sport : existing?.sport,
    phase: body.phase !== undefined ? body.phase : existing?.phase || "",
    teamA: body.teamA !== undefined ? body.teamA : existing?.teamA,
    teamB: body.teamB !== undefined ? body.teamB : existing?.teamB,
    venue: body.venue !== undefined ? body.venue : existing?.venue,
    status: body.status !== undefined ? body.status : existing?.status,
    scoreA: body.scoreA !== undefined ? body.scoreA : existing?.scoreA ?? null,
    scoreB: body.scoreB !== undefined ? body.scoreB : existing?.scoreB ?? null,
  };
  const details = [];
  const day = oneOf(merged.day, DAYS, "Dia da partida", details);
  const time = timeField(merged.time, "Horário da partida", details);
  const sport = trimmed(merged.sport, "Modalidade", details, { min: 2, max: 60 });
  const phase = trimmed(merged.phase, "Fase", details, { min: 0, max: 40, required: false });
  const teamA = trimmed(merged.teamA, "Equipe A", details, { min: 2, max: 60 });
  const teamB = trimmed(merged.teamB, "Equipe B", details, { min: 2, max: 60 });
  const venue = trimmed(merged.venue, "Local", details, { min: 2, max: 80 });
  const status = oneOf(merged.status, MATCH_STATUS, "Situação da partida", details);
  const scoreA = integerField(merged.scoreA, "Placar da equipe A", details, { min: 0, max: 999, nullable: true });
  const scoreB = integerField(merged.scoreB, "Placar da equipe B", details, { min: 0, max: 999, nullable: true });
  ensureValid(details);
  return { day, time, sport, phase, teamA, teamB, venue, status, scoreA, scoreB };
}

function campusValues(body, existing) {
  const merged = {
    name: body.name !== undefined ? body.name : existing?.name,
    status: body.status !== undefined ? body.status : existing?.status,
  };
  const details = [];
  const name = trimmed(merged.name, "Nome do campus", details, { min: 2, max: 80 });
  const status = oneOf(merged.status, CAMPUS_STATUS, "Situação da participação", details);
  ensureValid(details);
  const duplicate = campusNameTaken(name, existing?.id);
  if (duplicate) {
    throw new ApiError(409, "Já existe uma delegação com esse nome.", ["Escolha outro nome para o campus."]);
  }
  return { name, status };
}

function podiumValues(body) {
  const details = [];
  const modality = trimmed(body.modality, "Modalidade", details, { min: 2, max: 60 });
  const position = integerField(body.position, "Posição", details, { min: 1, max: 3 });
  const campusId = integerField(body.campusId, "Campus", details, { min: 1, max: Number.MAX_SAFE_INTEGER });
  ensureValid(details);
  if (!findCampus(campusId)) {
    throw new ApiError(400, "Campus informado não encontrado.", ["Selecione um campus cadastrado."]);
  }
  return { modality, position, campusId };
}

adminRouter.get(
  "/summary",
  asyncHandler(async (req, res) => {
    res.json(summary());
  })
);

adminRouter.get(
  "/matches",
  asyncHandler(async (req, res) => {
    res.json({ matches: listMatches() });
  })
);

adminRouter.post(
  "/matches",
  asyncHandler(async (req, res) => {
    const values = matchValues(readBody(req), null);
    res.status(201).json({ match: createMatch(values) });
  })
);

adminRouter.patch(
  "/matches/:id",
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const existing = findMatch(id);
    if (!existing) throw new ApiError(404, "Partida não encontrada.");
    const values = matchValues(readBody(req), existing);
    res.json({ match: updateMatch(id, values) });
  })
);

adminRouter.delete(
  "/matches/:id",
  asyncHandler(async (req, res) => {
    if (!deleteMatch(parseId(req.params.id))) throw new ApiError(404, "Partida não encontrada.");
    res.status(204).end();
  })
);

adminRouter.get(
  "/campuses",
  asyncHandler(async (req, res) => {
    res.json({ campuses: listCampuses().map(adminCampus) });
  })
);

adminRouter.post(
  "/campuses",
  asyncHandler(async (req, res) => {
    const values = campusValues(readBody(req), null);
    res.status(201).json({ campus: adminCampus(createCampus(values)) });
  })
);

adminRouter.patch(
  "/campuses/:id",
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const existing = findCampus(id);
    if (!existing) throw new ApiError(404, "Delegação não encontrada.");
    const values = campusValues(readBody(req), existing);
    res.json({ campus: adminCampus(updateCampus(id, values)) });
  })
);

adminRouter.delete(
  "/campuses/:id",
  asyncHandler(async (req, res) => {
    if (!deleteCampus(parseId(req.params.id))) throw new ApiError(404, "Delegação não encontrada.");
    res.status(204).end();
  })
);

adminRouter.get(
  "/standings/:id",
  asyncHandler(async (req, res) => {
    const campus = findCampus(parseId(req.params.id));
    if (!campus) throw new ApiError(404, "Delegação não encontrada.");
    res.json({ standing: { ...campus.standing, campusId: campus.id, campus: campus.name } });
  })
);

adminRouter.put(
  "/standings/:id",
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!findCampus(id)) throw new ApiError(404, "Delegação não encontrada.");
    const body = readBody(req);
    const details = [];
    const gold = integerField(body.gold, "Medalhas de ouro", details, { min: 0, max: 999 });
    const silver = integerField(body.silver, "Medalhas de prata", details, { min: 0, max: 999 });
    const bronze = integerField(body.bronze, "Medalhas de bronze", details, { min: 0, max: 999 });
    ensureValid(details);
    const campus = setStanding(id, { gold, silver, bronze });
    res.json({ standing: { ...campus.standing, campusId: campus.id, campus: campus.name } });
  })
);

adminRouter.get(
  "/results",
  asyncHandler(async (req, res) => {
    res.json({ campuses: listCampuses().map(adminCampus), podiums: listPodiums() });
  })
);

adminRouter.get(
  "/podiums",
  asyncHandler(async (req, res) => {
    res.json({ podiums: listPodiums() });
  })
);

adminRouter.post(
  "/podiums",
  asyncHandler(async (req, res) => {
    const values = podiumValues(readBody(req));
    res.status(201).json({ podium: upsertPodium(values) });
  })
);

adminRouter.delete(
  "/podiums/:id",
  asyncHandler(async (req, res) => {
    if (!deletePodium(parseId(req.params.id))) throw new ApiError(404, "Pódio não encontrado.");
    res.status(204).end();
  })
);
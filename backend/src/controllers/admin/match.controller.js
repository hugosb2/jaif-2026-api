import * as MatchModel from "../../models/match.model.js";
import { matchView } from "../../views/match.view.js";
import { ApiError, ensureValid, integerField, oneOf, parseId, readBody, timeField, trimmed } from "../../utils/http.js";
import { recordAudit } from "../../services/audit.js";

const DAYS = ["09/12", "10/12", "11/12"];
const MATCH_STATUS = ["scheduled", "live", "finished", "cancelled"];
const AUDIT_FIELDS = ["day", "time", "sport", "phase", "teamA", "teamB", "venue", "status", "scoreA", "scoreB", "woA", "woB"];

function changedFields(existing, values) {
  return Object.fromEntries(
    AUDIT_FIELDS.filter((field) => existing[field] !== values[field]).map((field) => [
      field,
      { from: existing[field], to: values[field] },
    ])
  );
}

function matchLabel(match) {
  return `${match.teamA} × ${match.teamB} (${match.sport})`;
}

// O placar aceita número, vazio ou "WO". Nada entra no banco antes da regra de
// WO abaixo, que zera os números e marca a equipe ausente.
function textScore(value) {
  if (value === null || value === undefined) return null;
  const text = String(value).trim().toUpperCase().replace(/[.\s/]/g, "");
  if (text === "") return null;
  if (text === "WO") return 1;
  return value;
}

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
    scoreA: body.scoreA !== undefined ? textScore(body.scoreA) : existing?.scoreA ?? null,
    scoreB: body.scoreB !== undefined ? textScore(body.scoreB) : existing?.scoreB ?? null,
    woA: body.woA !== undefined ? body.woA : existing?.woA ?? false,
    woB: body.woB !== undefined ? body.woB : existing?.woB ?? false,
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
  let woA = merged.woA === true;
  let woB = merged.woB === true;
  let finalStatus = status;

  // WO: uma das equipes não se apresentou. O placar numérico não se aplica e
  // vale vitória para a outra equipe. Com as duas em WO ninguém vence: as duas
  // perdem e a prova não distribui medalha (vide scoring.js). O WO só conta
  // depois de encerrada, então marcar WO não muda o quadro sozinho.
  if (woA || woB) {
    merged.scoreA = null;
    merged.scoreB = null;
  }
  let scoreA = integerField(merged.scoreA, "Placar da equipe A", details, { min: 0, max: 999, nullable: true });
  let scoreB = integerField(merged.scoreB, "Placar da equipe B", details, { min: 0, max: 999, nullable: true });

  if (woA || woB) {
    scoreA = null;
    scoreB = null;
    // WO registrado sem encerrar a partida: o painel ainda está editando o placar.
    if (finalStatus === "scheduled") finalStatus = "live";
  } else if (scoreA !== null && scoreB !== null) {
    woA = false;
    woB = false;
  }
  ensureValid(details);
  return { day, time, sport, phase, teamA, teamB, venue, status: finalStatus, scoreA, scoreB, woA, woB };
}

export async function index(req, res) {
  const matches = await MatchModel.list();
  res.json({ matches: matches.map(matchView) });
}

export async function create(req, res) {
  const values = matchValues(readBody(req), null);
  const match = await MatchModel.create(values);
  await recordAudit(req, {
    action: "created",
    entity: "match",
    entityId: match.id,
    summary: `Cadastrou a partida ${matchLabel(match)}`,
    metadata: {
      day: match.day,
      time: match.time,
      sport: match.sport,
      teamA: match.teamA,
      teamB: match.teamB,
      status: match.status,
    },
  });
  res.status(201).json({ match: matchView(match) });
}

export async function update(req, res) {
  const id = parseId(req.params.id);
  const existing = await MatchModel.findById(id);
  if (!existing) throw new ApiError(404, "Partida não encontrada.");
  const values = matchValues(readBody(req), existing);
  const match = await MatchModel.update(id, values);
  await recordAudit(req, {
    action: "updated",
    entity: "match",
    entityId: match.id,
    summary: `Atualizou a partida ${matchLabel(match)}`,
    metadata: { changes: changedFields(existing, match) },
  });
  res.json({ match: matchView(match) });
}

export async function destroy(req, res) {
  const id = parseId(req.params.id);
  const existing = await MatchModel.findById(id);
  if (!existing) throw new ApiError(404, "Partida não encontrada.");
  const removed = await MatchModel.remove(id);
  if (!removed) throw new ApiError(404, "Partida não encontrada.");
  await recordAudit(req, {
    action: "deleted",
    entity: "match",
    entityId: existing.id,
    summary: `Excluiu a partida ${matchLabel(existing)}`,
    metadata: {
      day: existing.day,
      time: existing.time,
      sport: existing.sport,
      teamA: existing.teamA,
      teamB: existing.teamB,
      status: existing.status,
    },
  });
  res.status(204).end();
}
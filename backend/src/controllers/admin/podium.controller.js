import * as CampusModel from "../../models/campus.model.js";
import * as PodiumEntryModel from "../../models/podium-entry.model.js";
import { ApiError, ensureValid, integerField, readBody, trimmed } from "../../utils/http.js";
import { recordAudit } from "../../services/audit.js";
import {
  PODIUM_MODES,
  clearCampus,
  clearSport,
  podiumMode,
  podiumOverview,
  saveMode,
  setCampus,
} from "../../services/podium.js";

// O pódio manual aceita uma equipe por colocação e uma colocação por equipe na
// prova: as linhas que conflitam são substituídas. Nada entra no banco antes de
// toda a entrada ser validada.
function parsePlace(body, details) {
  const sport = trimmed(body.sport, "Modalidade", details, { min: 2, max: 60 });
  const campus = trimmed(body.campus, "Equipe", details, { min: 1, max: 60 });
  const position = integerField(body.position, "Colocação", details, { min: 1, max: 3 });
  return { sport, campus, position };
}

async function ensureCampusExists(name) {
  const campus = await CampusModel.findByName(name);
  if (!campus) {
    throw new ApiError(404, "Delegação não encontrada.", [
      "Cadastre a delegação antes de informar o pódio.",
    ]);
  }
  return campus;
}

// Prova por prova: pódio que vai ao site, de onde ele vem e o que falta.
export async function index(req, res) {
  res.json(await podiumOverview());
}

// Uma colocação por vez (ex.: o painel salvando "1º lugar: Guanambi").
export async function setPlace(req, res) {
  const body = readBody(req);
  const details = [];
  const { sport, campus, position } = parsePlace(body, details);
  ensureValid(details);
  await ensureCampusExists(campus);
  const { removed } = await PodiumEntryModel.setEntry({ sport, position, campus });
  await recordAudit(req, {
    action: "updated",
    entity: "podium",
    summary: `Informou o ${position}º lugar de ${sport}: ${campus}`,
    metadata: { sport, position, campus, replaced: removed },
  });
  res.json(await podiumOverview());
}

// O pódio de uma delegação de uma vez: [{ sport, position }, ...].
export async function setCampusPlaces(req, res) {
  const body = readBody(req);
  const details = [];
  const campus = trimmed(body.campus, "Equipe", details, { min: 1, max: 60 });
  if (!Array.isArray(body.entries)) details.push("Liste as colocações da equipe.");
  const parsed = (Array.isArray(body.entries) ? body.entries : []).map((entry) =>
    parsePlace({ campus, ...entry }, details)
  );
  ensureValid(details);
  await ensureCampusExists(campus);
  const { saved, skipped } = await setCampus(campus, parsed);
  await recordAudit(req, {
    action: "updated",
    entity: "podium",
    summary: `Definiu o pódio manual de ${campus}`,
    metadata: { campus, entries: parsed.slice(0, 12), saved, skipped },
  });
  res.json({ ...(await podiumOverview()), saved, skipped });
}

// Volta a prova (ou a delegação) para o que o placar decide.
export async function clear(req, res) {
  const body = readBody(req);
  const details = [];
  const scope = body.scope ?? "sport";
  let removed;
  if (scope === "sport") {
    const sport = trimmed(body.sport, "Modalidade", details, { min: 2, max: 60 });
    ensureValid(details);
    removed = (await clearSport(sport)).count;
    await recordAudit(req, {
      action: "deleted",
      entity: "podium",
      summary: `Removi o pódio manual de ${sport}`,
      metadata: { scope, sport, removed },
    });
  } else if (scope === "campus") {
    const campus = trimmed(body.campus, "Equipe", details, { min: 1, max: 60 });
    ensureValid(details);
    removed = (await clearCampus(campus)).count;
    await recordAudit(req, {
      action: "deleted",
      entity: "podium",
      summary: `Removi o pódio manual de ${campus}`,
      metadata: { scope, campus, removed },
    });
  } else {
    throw new ApiError(400, "Escopo inválido.", ['Use "sport" ou "campus".']);
  }
  res.json(await podiumOverview());
}

export async function setMode(req, res) {
  const mode = String(readBody(req).mode ?? "");
  if (!PODIUM_MODES.includes(mode)) {
    throw new ApiError(400, "Modo inválido.", ['Use "auto" ou "manual".']);
  }
  const previous = await podiumMode();
  const saved = await saveMode(mode);
  await recordAudit(req, {
    action: "updated",
    entity: "podium",
    summary: saved === "manual" ? "Ativou o pódio manual" : "Ativou o pódio automático",
    metadata: { mode: saved, previous },
  });
  res.json({ mode: saved });
}

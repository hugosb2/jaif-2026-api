import * as CampusModel from "../../models/campus.model.js";
import * as MatchModel from "../../models/match.model.js";
import { scoredMedals, scoredPlaces } from "../../services/scoring.js";
import { adminCampus, standingDetail } from "../../views/campus.view.js";
import { ApiError, parseId } from "../../utils/http.js";

// Quadro de medalhas calculado pelo placar, com o campus de cada colocação.
async function computedMedals() {
  const [campuses, matches] = await Promise.all([CampusModel.list(), MatchModel.list()]);
  const idByName = {};
  for (const campus of campuses) idByName[campus.name] = campus.id;
  return scoredMedals(scoredPlaces(matches)).map((row) => ({
    ...row,
    campusId: idByName[row.campus] ?? null,
  }));
}

export async function standingsIndex(req, res) {
  const id = parseId(req.params.id);
  const campus = await CampusModel.findById(id);
  if (!campus) throw new ApiError(404, "Delegação não encontrada.");
  const medals = (await computedMedals()).filter((row) => row.campusId === campus.id);
  const counter = { gold: 0, silver: 0, bronze: 0 };
  for (const row of medals) {
    counter.gold += row.gold;
    counter.silver += row.silver;
    counter.bronze += row.bronze;
  }
  res.json({ standing: { ...standingDetail({ ...campus, ...counter }), medals } });
}

// O quadro de medalhas é derivado do placar; não há como editar números soltos.
export async function setStanding(req, res) {
  throw new ApiError(
    409,
    "O quadro de medalhas é calculado automaticamente pelo placar das partidas.",
    ["Corrija o placar em Placares; ouro, prata e bronze são atualizados sozinhos."]
  );
}

export async function results(req, res) {
  const [campuses, medals] = await Promise.all([CampusModel.list(), computedMedals()]);
  const byName = new Map(medals.map((row) => [row.campus, row]));
  res.json({
    campuses: campuses.map((campus) => {
      const row = byName.get(campus.name);
      return adminCampus({
        ...campus,
        gold: row ? row.gold : 0,
        silver: row ? row.silver : 0,
        bronze: row ? row.bronze : 0,
      });
    }),
    standings: medals,
  });
}

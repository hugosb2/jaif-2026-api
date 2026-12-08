import * as CampusModel from "../models/campus.model.js";
import * as MatchModel from "../models/match.model.js";
import * as PodiumModel from "../models/podium.model.js";
import { scoredMedals, scoredPodiums } from "../services/scoring.js";
import { publicCampus, standingView } from "../views/campus.view.js";
import { matchView } from "../views/match.view.js";
import { podiumGroups, podiumMembers } from "../views/podium.view.js";

// O pódio e o quadro de medalhas são derivados do placar das partidas. A tabela
// Podium guarda só os nomes das equipes e os pódios que o placar não decide.
async function idByCampusName() {
  const campuses = await CampusModel.list();
  const idByName = {};
  for (const campus of campuses) idByName[campus.name] = campus.id;
  return idByName;
}

async function computedGroups(idByName) {
  const [podiums, matches] = await Promise.all([PodiumModel.list(), MatchModel.list()]);
  const scored = scoredPodiums(matches, podiums).map((podium) => ({
    ...podium,
    places: podium.places.map((place) => ({
      ...place,
      campusId: place.campusId ?? idByName[place.campus] ?? null,
    })),
  }));
  return podiumGroups(scored, podiumMembers(podiums));
}

export async function schedule(req, res) {
  const matches = await MatchModel.list();
  res.json({ matches: matches.map(matchView) });
}

export async function results(req, res) {
  const [idByName, matches] = await Promise.all([idByCampusName(), MatchModel.list()]);
  const groups = await computedGroups(idByName);
  const finished = matches.filter((match) => match.status === "finished");
  res.json({
    standings: scoredMedals(groups).map((row) => standingView(row, idByName[row.campus] ?? null)),
    podiums: groups,
    matches: finished.map(matchView),
  });
}

export async function campuses(req, res) {
  const rows = await CampusModel.list();
  res.json({ campuses: rows.map(publicCampus) });
}
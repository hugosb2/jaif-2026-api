import * as CampusModel from "../models/campus.model.js";
import * as GalleryModel from "../models/gallery.model.js";
import * as MatchModel from "../models/match.model.js";
import { currentMedals } from "../services/medals.js";
import { currentPlaces } from "../services/podium.js";
import { publicCampus, standingView } from "../views/campus.view.js";
import { galleryListView } from "../views/gallery.view.js";
import { matchView } from "../views/match.view.js";

// O quadro de medalhas é derivado do placar das partidas.
async function idByCampusName() {
  const campuses = await CampusModel.list();
  const idByName = {};
  for (const campus of campuses) idByName[campus.name] = campus.id;
  return idByName;
}

export async function schedule(req, res) {
  const matches = await MatchModel.list();
  res.json({ matches: matches.map(matchView) });
}

export async function results(req, res) {
  const [idByName, matches, medals, podium] = await Promise.all([
    idByCampusName(),
    MatchModel.list(),
    currentMedals(),
    currentPlaces(),
  ]);
  const finished = matches.filter((match) => match.status === "finished");
  res.json({
    mode: medals.mode,
    standings: medals.rows.map((row) => standingView(row, idByName[row.campus] ?? null)),
    matches: finished.map(matchView),
    // Pódio das provas: automático (o placar decide) ou manual (informado pela
    // organização). `podiums` só traz as provas que já têm pódio definido, então
    // o site mostra a seção apenas quando existe resultado.
    podiumMode: podium.mode,
    podiums: podium.places,
  });
}

export async function campuses(req, res) {
  const rows = await CampusModel.list();
  res.json({ campuses: rows.map(publicCampus) });
}

export async function gallery(req, res) {
  const images = await GalleryModel.list();
  res.json({ images: galleryListView(images) });
}

import * as CampusModel from "../models/campus.model.js";
import * as GalleryModel from "../models/gallery.model.js";
import * as MatchModel from "../models/match.model.js";
import { scoredMedals, scoredPlaces } from "../services/scoring.js";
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
  const [idByName, matches] = await Promise.all([idByCampusName(), MatchModel.list()]);
  const standings = scoredMedals(scoredPlaces(matches));
  const finished = matches.filter((match) => match.status === "finished");
  res.json({
    standings: standings.map((row) => standingView(row, idByName[row.campus] ?? null)),
    matches: finished.map(matchView),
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

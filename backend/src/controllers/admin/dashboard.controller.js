import * as CampusModel from "../../models/campus.model.js";
import * as GalleryModel from "../../models/gallery.model.js";
import * as MatchModel from "../../models/match.model.js";
import { scoredMedals, scoredPlaces } from "../../services/scoring.js";
import { summaryView } from "../../views/summary.view.js";

export async function summary(req, res) {
  const [matches, campuses, gallery, allMatches, recentMatches] = await Promise.all([
    MatchModel.count(),
    CampusModel.count(),
    GalleryModel.count(),
    MatchModel.list(),
    MatchModel.recent(5),
  ]);
  // Medalhas são derivadas do placar das partidas.
  const medals = scoredMedals(scoredPlaces(allMatches));
  res.json(summaryView({ matches, campuses, gallery, medals, recentMatches }));
}

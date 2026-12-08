import * as CampusModel from "../../models/campus.model.js";
import * as MatchModel from "../../models/match.model.js";
import * as PodiumModel from "../../models/podium.model.js";
import { scoredMedals, scoredPodiums } from "../../services/scoring.js";
import { summaryView } from "../../views/summary.view.js";

export async function summary(req, res) {
  const [matches, campuses, allMatches, manualPodiums, recentMatches] = await Promise.all([
    MatchModel.count(),
    CampusModel.count(),
    MatchModel.list(),
    PodiumModel.list(),
    MatchModel.recent(5),
  ]);
  // Pódios e medalhas são derivados do placar das partidas.
  const podiums = scoredPodiums(allMatches, manualPodiums);
  const medals = scoredMedals(podiums);
  res.json(summaryView({ matches, campuses, podiums, medals, recentMatches }));
}

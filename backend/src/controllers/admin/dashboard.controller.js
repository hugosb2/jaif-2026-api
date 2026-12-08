import * as CampusModel from "../../models/campus.model.js";
import * as MatchModel from "../../models/match.model.js";
import * as PodiumModel from "../../models/podium.model.js";
import { summaryView } from "../../views/summary.view.js";

export async function summary(req, res) {
  const [matches, campuses, podiums, medals, recentMatches] = await Promise.all([
    MatchModel.count(),
    CampusModel.count(),
    PodiumModel.count(),
    CampusModel.medalTotals(),
    MatchModel.recent(5),
  ]);
  res.json(summaryView({ matches, campuses, podiums, medals, recentMatches }));
}
import * as CampusModel from "../models/campus.model.js";
import * as MatchModel from "../models/match.model.js";
import * as PodiumModel from "../models/podium.model.js";
import { publicCampus, standingView } from "../views/campus.view.js";
import { matchView } from "../views/match.view.js";
import { podiumGroups } from "../views/podium.view.js";

export async function schedule(req, res) {
  const matches = await MatchModel.list();
  res.json({ matches: matches.map(matchView) });
}

export async function results(req, res) {
  const [campuses, podiums, matches] = await Promise.all([
    CampusModel.standings(),
    PodiumModel.list(),
    MatchModel.list(),
  ]);
  const finished = matches.filter(
    (match) =>
      match.status === "finished" &&
      match.scoreA !== null &&
      match.scoreA !== undefined &&
      match.scoreB !== null &&
      match.scoreB !== undefined
  );
  res.json({
    standings: campuses.map(standingView),
    podiums: podiumGroups(podiums),
    matches: finished.map(matchView),
  });
}

export async function campuses(req, res) {
  const rows = await CampusModel.list();
  res.json({ campuses: rows.map(publicCampus) });
}
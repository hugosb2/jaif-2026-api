import { recentMatchView } from "./match.view.js";

export function summaryView({ matches, campuses, podiums, medals, recentMatches }) {
  return {
    summary: {
      matches,
      campuses,
      medals: medals.gold + medals.silver + medals.bronze,
      podiums,
    },
    recentMatches: recentMatches.map(recentMatchView),
  };
}
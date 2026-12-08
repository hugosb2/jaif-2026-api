import { recentMatchView } from "./match.view.js";

export function summaryView({ matches, campuses, podiums, medals, recentMatches }) {
  return {
    summary: {
      matches,
      campuses,
      medals: medals.reduce((total, row) => total + row.total, 0),
      podiums: podiums.reduce((total, podium) => total + podium.places.length, 0),
    },
    recentMatches: recentMatches.map(recentMatchView),
  };
}

import { recentMatchView } from "./match.view.js";

export function summaryView({ matches, campuses, gallery, medals, recentMatches }) {
  return {
    summary: {
      matches,
      campuses,
      gallery: gallery || 0,
      medals: medals.reduce((total, row) => total + row.total, 0),
    },
    recentMatches: recentMatches.map(recentMatchView),
  };
}

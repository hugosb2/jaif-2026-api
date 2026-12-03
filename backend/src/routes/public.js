import { Router } from "express";
import { asyncHandler } from "../http.js";
import { publicCampus, listCampuses, listMatches, podiumGroups, standings } from "../db.js";

export const publicRouter = Router();

publicRouter.get(
  "/schedule",
  asyncHandler(async (req, res) => {
    res.json({ matches: listMatches() });
  })
);

publicRouter.get(
  "/results",
  asyncHandler(async (req, res) => {
    res.json({ standings: standings(), podiums: podiumGroups() });
  })
);

publicRouter.get(
  "/campuses",
  asyncHandler(async (req, res) => {
    res.json({ campuses: listCampuses().map(publicCampus) });
  })
);

import { Router } from "express";
import { asyncHandler } from "../utils/http.js";
import * as dashboard from "../controllers/admin/dashboard.controller.js";
import * as campuses from "../controllers/admin/campus.controller.js";
import * as matches from "../controllers/admin/match.controller.js";
import * as results from "../controllers/admin/result.controller.js";
import * as podium from "../controllers/admin/podium.controller.js";
import * as gallery from "../controllers/admin/gallery.controller.js";
import * as users from "../controllers/admin/user.controller.js";
import * as auditLogs from "../controllers/admin/audit.controller.js";
import { requireAdmin } from "../middlewares/auth.js";

export const adminRouter = Router();

adminRouter.get("/summary", asyncHandler(dashboard.summary));

adminRouter.get("/matches", asyncHandler(matches.index));
adminRouter.post("/matches", asyncHandler(matches.create));
adminRouter.patch("/matches/:id", asyncHandler(matches.update));
adminRouter.delete("/matches/:id", asyncHandler(matches.destroy));

adminRouter.get("/campuses", asyncHandler(campuses.index));
adminRouter.post("/campuses", asyncHandler(campuses.create));
adminRouter.patch("/campuses/:id", asyncHandler(campuses.update));
adminRouter.delete("/campuses/:id", asyncHandler(campuses.destroy));

adminRouter.get("/standings/:id", asyncHandler(results.standingsIndex));
adminRouter.put("/standings/:id", asyncHandler(results.setStanding));

adminRouter.get("/results", asyncHandler(results.results));
adminRouter.put("/results/mode", asyncHandler(results.setMode));

// Pódio: automático (calculado pelo placar) ou manual (informado aqui).
adminRouter.get("/podiums", asyncHandler(podium.index));
adminRouter.put("/podiums", asyncHandler(podium.setPlace));
adminRouter.delete("/podiums", asyncHandler(podium.clear));
adminRouter.put("/podiums/mode", asyncHandler(podium.setMode));
adminRouter.put("/podiums/campus", asyncHandler(podium.setCampusPlaces));

adminRouter.get("/gallery", asyncHandler(gallery.index));
adminRouter.post("/gallery", asyncHandler(gallery.create));
adminRouter.delete("/gallery/:id", asyncHandler(gallery.destroy));

adminRouter.get("/logs", requireAdmin, asyncHandler(auditLogs.index));

adminRouter.get("/users", requireAdmin, asyncHandler(users.index));
adminRouter.post("/users", requireAdmin, asyncHandler(users.create));
adminRouter.patch("/users/:id", requireAdmin, asyncHandler(users.update));
adminRouter.delete("/users/:id", requireAdmin, asyncHandler(users.destroy));


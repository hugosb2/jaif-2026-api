import { Router } from "express";
import { asyncHandler } from "../utils/http.js";
import * as controller from "../controllers/public.controller.js";

export const publicRouter = Router();

publicRouter.get("/schedule", asyncHandler(controller.schedule));
publicRouter.get("/results", asyncHandler(controller.results));
publicRouter.get("/campuses", asyncHandler(controller.campuses));
publicRouter.get("/gallery", asyncHandler(controller.gallery));

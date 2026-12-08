import { Router } from "express";
import { asyncHandler } from "../utils/http.js";
import * as controller from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.js";

export const authRouter = Router();

authRouter.post("/login", asyncHandler(controller.login));
authRouter.get("/me", requireAuth, asyncHandler(controller.me));
authRouter.post("/logout", asyncHandler(controller.logout));
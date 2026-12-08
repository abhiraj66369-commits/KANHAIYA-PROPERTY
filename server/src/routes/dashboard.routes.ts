import { Router } from "express";
import { dashboardService } from "../services/dashboard.service.js";
import { requireAuth } from "../middlewares/requireAuth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const dashboardRouter = Router();

dashboardRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = await dashboardService.forUser(req.user!.userId);
    sendSuccess(res, data, "Dashboard data fetched");
  })
);

dashboardRouter.get(
  "/portal-stats",
  asyncHandler(async (_req, res) => {
    const data = await dashboardService.portalStats();
    sendSuccess(res, data, "Portal stats fetched");
  })
);

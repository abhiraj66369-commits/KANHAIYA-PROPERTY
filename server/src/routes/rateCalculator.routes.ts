import { Router } from "express";
import { rateCalculatorController } from "../controllers/rateCalculator.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { BIHAR_LOCATIONS, DISTRICTS } from "../../../shared/constants/locations.js";

export const rateCalculatorRouter = Router();

rateCalculatorRouter.post("/", asyncHandler(rateCalculatorController.calculate));

/** Server is the source of truth for location data too, so it can be
 *  extended via admin panel later without a client redeploy. */
rateCalculatorRouter.get("/locations", (_req, res) => {
  sendSuccess(res, { districts: DISTRICTS, locations: BIHAR_LOCATIONS }, "Locations fetched");
});

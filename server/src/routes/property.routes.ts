import { Router } from "express";
import { propertyController } from "../controllers/property.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAuth } from "../middlewares/requireAuth.js";

export const propertyRouter = Router();

propertyRouter.use(requireAuth);

propertyRouter.post("/", asyncHandler(propertyController.register));
propertyRouter.get("/", asyncHandler(propertyController.myProperties));

export const applicationRouter = Router();
applicationRouter.use(requireAuth);
applicationRouter.get("/", asyncHandler(propertyController.myApplications));
applicationRouter.get("/:id", asyncHandler(propertyController.getApplication));

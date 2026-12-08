import type { Request, Response } from "express";
import { createPropertySchema } from "../validators/property.validator.js";
import { propertyService } from "../services/property.service.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { AppError } from "../middlewares/errorHandler.js";

export const propertyController = {
  async register(req: Request, res: Response) {
    const input = createPropertySchema.parse(req.body);
    const result = await propertyService.registerProperty(req.user!.userId, input);
    sendSuccess(res, result, "Property registered and application submitted", 201);
  },

  async myProperties(req: Request, res: Response) {
    const properties = await propertyService.myProperties(req.user!.userId);
    sendSuccess(res, properties, "Properties fetched");
  },

  async myApplications(req: Request, res: Response) {
    const applications = await propertyService.myApplications(req.user!.userId);
    sendSuccess(res, applications, "Applications fetched");
  },

  async getApplication(req: Request, res: Response) {
    if (!req.params.id) throw new AppError("Application ID is required", 400);
    const application = await propertyService.getApplication(req.params.id, req.user!.userId, req.user!.roleName);
    sendSuccess(res, application, "Application fetched");
  },
};

import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middlewares/requireAuth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { certificateService } from "../services/certificate.service.js";

export const certificateRouter = Router();
certificateRouter.use(requireAuth);

certificateRouter.post(
  "/generate",
  asyncHandler(async (req, res) => {
    const { applicationId } = z.object({ applicationId: z.string().uuid() }).parse(req.body);
    const certificate = await certificateService.generate(applicationId, req.user!.userId);
    sendSuccess(res, certificate, "Certificate generated successfully", 201);
  })
);

certificateRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    sendSuccess(res, await certificateService.myCertificates(req.user!.userId), "Certificates fetched");
  })
);

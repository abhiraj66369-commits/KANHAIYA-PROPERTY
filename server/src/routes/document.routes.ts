import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middlewares/requireAuth.js";
import { requirePermission } from "../middlewares/rbac.js";
import { uploadDocument } from "../config/upload.js";
import { documentService } from "../services/document.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { AppError } from "../middlewares/errorHandler.js";

export const documentRouter = Router();
documentRouter.use(requireAuth);

const uploadBodySchema = z.object({
  propertyId: z.string().uuid(),
  documentType: z.string().min(1),
});

documentRouter.post(
  "/",
  uploadDocument.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new AppError("No file uploaded", 422);
    const { propertyId, documentType } = uploadBodySchema.parse(req.body);
    const doc = await documentService.upload(req.user!.userId, propertyId, documentType, req.file);
    sendSuccess(res, doc, "Document uploaded successfully", 201);
  })
);

documentRouter.get(
  "/property/:propertyId",
  asyncHandler(async (req, res) => {
    const docs = await documentService.listForProperty(req.params.propertyId);
    sendSuccess(res, docs, "Documents fetched");
  })
);

// --- Admin verification queue ---

documentRouter.get(
  "/admin/queue",
  requirePermission("document:verify"),
  asyncHandler(async (_req, res) => {
    const docs = await documentService.listPendingForAdmin();
    sendSuccess(res, docs, "Document queue fetched");
  })
);

documentRouter.post(
  "/admin/:id/verify",
  requirePermission("document:verify"),
  asyncHandler(async (req, res) => {
    const doc = await documentService.verify(req.params.id, req.user!.userId);
    sendSuccess(res, doc, "Document verified");
  })
);

documentRouter.post(
  "/admin/:id/reject",
  requirePermission("document:verify"),
  asyncHandler(async (req, res) => {
    const { reason } = z.object({ reason: z.string().min(3) }).parse(req.body);
    const doc = await documentService.reject(req.params.id, req.user!.userId, reason);
    sendSuccess(res, doc, "Document rejected");
  })
);

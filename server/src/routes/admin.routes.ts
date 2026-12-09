import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middlewares/requireAuth.js";
import { requirePermission } from "../middlewares/rbac.js";
import { adminService } from "../services/admin.service.js";
import { documentService } from "../services/document.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const adminRouter = Router();
adminRouter.use(requireAuth);

adminRouter.get(
  "/dashboard",
  requirePermission("property:view"),
  asyncHandler(async (_req, res) => {
    sendSuccess(res, await adminService.dashboard(), "Admin dashboard fetched");
  })
);

// --- Users ---
adminRouter.get(
  "/users",
  requirePermission("user:manage"),
  asyncHandler(async (req, res) => {
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    sendSuccess(res, await adminService.listUsers(search), "Users fetched");
  })
);

adminRouter.patch(
  "/users/:id/status",
  requirePermission("user:manage"),
  asyncHandler(async (req, res) => {
    const { isActive } = z.object({ isActive: z.boolean() }).parse(req.body);
    sendSuccess(res, await adminService.setUserActive(req.params.id, isActive, req.user!.userId), "User updated");
  })
);

// --- Properties / Applications ---
adminRouter.get(
  "/properties",
  requirePermission("property:view"),
  asyncHandler(async (req, res) => {
    const status = typeof req.query.status === "string" ? req.query.status : undefined;
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    sendSuccess(res, await adminService.listProperties({ status, search }), "Properties fetched");
  })
);

adminRouter.post(
  "/properties/:id/approve",
  requirePermission("property:approve"),
  asyncHandler(async (req, res) => {
    const { remarks } = z.object({ remarks: z.string().optional() }).parse(req.body ?? {});
    sendSuccess(res, await adminService.approveApplication(req.params.id, req.user!.userId, remarks), "Application approved");
  })
);

adminRouter.post(
  "/properties/:id/reject",
  requirePermission("property:reject"),
  asyncHandler(async (req, res) => {
    const { reason } = z.object({ reason: z.string().min(3) }).parse(req.body);
    sendSuccess(res, await adminService.rejectApplication(req.params.id, req.user!.userId, reason), "Application rejected");
  })
);

adminRouter.post(
  "/properties/:id/status",
  requirePermission("property:approve"),
  asyncHandler(async (req, res) => {
    const { status, remarks } = z
      .object({
        status: z.enum(["DOCUMENT_VERIFICATION", "UNDER_REVIEW", "APPROVED", "REJECTED", "COMPLETED"]),
        remarks: z.string().optional(),
      })
      .parse(req.body);
    sendSuccess(
      res,
      await adminService.updateApplicationStatus(req.params.id, status, remarks, req.user!.userId),
      "Application status updated"
    );
  })
);

// --- Document verification queue (reuses documentService from Phase 3) ---
adminRouter.get(
  "/documents",
  requirePermission("document:verify"),
  asyncHandler(async (_req, res) => {
    sendSuccess(res, await documentService.listPendingForAdmin(), "Document queue fetched");
  })
);

// --- Log feeds ---
adminRouter.get(
  "/audit-logs",
  requirePermission("audit:view"),
  asyncHandler(async (_req, res) => {
    sendSuccess(res, await adminService.auditLogs(), "Audit logs fetched");
  })
);

adminRouter.get(
  "/ai-chat-logs",
  requirePermission("audit:view"),
  asyncHandler(async (_req, res) => {
    sendSuccess(res, await adminService.aiChatLogs(), "AI chat logs fetched");
  })
);

adminRouter.get(
  "/land-record-logs",
  requirePermission("audit:view"),
  asyncHandler(async (_req, res) => {
    sendSuccess(res, await adminService.landRecordLogs(), "Land record logs fetched");
  })
);

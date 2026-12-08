import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { attachUserIfPresent, requireAuth } from "../middlewares/requireAuth.js";
import { requirePermission } from "../middlewares/rbac.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { AppError } from "../middlewares/errorHandler.js";

export const supportRouter = Router();

const contactSchema = z.object({
  fullName: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email address"),
  subject: z.string().min(3, "Subject is too short"),
  message: z.string().min(10, "Please write a bit more detail"),
});

// Public — anyone can submit, even guests. If they're logged in we link the ticket to their account.
supportRouter.post(
  "/",
  attachUserIfPresent,
  asyncHandler(async (req, res) => {
    const input = contactSchema.parse(req.body);

    let userId = req.user?.userId;
    if (!userId) {
      // Guest submission — attach to an existing account with this email if
      // one exists, otherwise the ticket still needs an owner in our schema,
      // so we require login for guests rather than silently dropping the message.
      const existing = await prisma.user.findUnique({ where: { email: input.email } });
      if (!existing) {
        throw new AppError(
          "Please log in (or register) with this email first so we can follow up with you on your account.",
          401
        );
      }
      userId = existing.id;
    }

    const ticket = await prisma.supportTicket.create({
      data: {
        userId,
        subject: input.subject,
        message: input.message,
      },
    });

    sendSuccess(res, ticket, "Your message has been received. Our team will get back to you soon.", 201);
  })
);

supportRouter.get(
  "/mine",
  requireAuth,
  asyncHandler(async (req, res) => {
    const tickets = await prisma.supportTicket.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: "desc" },
    });
    sendSuccess(res, tickets, "Your support tickets fetched");
  })
);

supportRouter.get(
  "/admin",
  requireAuth,
  requirePermission("property:view"),
  asyncHandler(async (_req, res) => {
    const tickets = await prisma.supportTicket.findMany({
      include: { user: { select: { fullName: true, email: true } } },
      orderBy: { createdAt: "desc" },
    });
    sendSuccess(res, tickets, "All support tickets fetched");
  })
);

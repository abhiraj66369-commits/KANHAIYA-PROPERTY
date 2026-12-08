import { Router } from "express";
import { z } from "zod";
import { attachUserIfPresent } from "../middlewares/requireAuth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { aiService } from "../services/ai.service.js";

export const aiRouter = Router();
aiRouter.use(attachUserIfPresent);

const chatSchema = z.object({
  sessionId: z.string().min(1),
  message: z.string().min(1).max(1000),
  language: z.enum(["en", "hi"]).default("en"),
});

aiRouter.post(
  "/chat",
  asyncHandler(async (req, res) => {
    const input = chatSchema.parse(req.body);
    const result = await aiService.chat(req.user?.userId, input.sessionId, input.message, input.language);
    sendSuccess(res, result, "Response generated");
  })
);

aiRouter.get(
  "/chat/:sessionId",
  asyncHandler(async (req, res) => {
    sendSuccess(res, await aiService.history(req.params.sessionId), "Chat history fetched");
  })
);

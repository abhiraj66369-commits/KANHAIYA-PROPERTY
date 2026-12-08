import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { paymentService } from "../services/payment.service.js";
import { initiatePaymentSchema, confirmPaymentSchema } from "../validators/payment.validator.js";

export const paymentRouter = Router();
paymentRouter.use(requireAuth);

paymentRouter.post(
  "/initiate",
  asyncHandler(async (req, res) => {
    const { applicationId } = initiatePaymentSchema.parse(req.body);
    const payment = await paymentService.initiate(applicationId, req.user!.userId);
    sendSuccess(res, payment, "Payment initiated", 201);
  })
);

paymentRouter.post(
  "/confirm",
  asyncHandler(async (req, res) => {
    const { paymentId, providerReferenceId } = confirmPaymentSchema.parse(req.body);
    const payment = await paymentService.confirm(paymentId, providerReferenceId, req.user!.userId);
    sendSuccess(res, payment, "Payment confirmed");
  })
);

paymentRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    sendSuccess(res, await paymentService.myPayments(req.user!.userId), "Payments fetched");
  })
);

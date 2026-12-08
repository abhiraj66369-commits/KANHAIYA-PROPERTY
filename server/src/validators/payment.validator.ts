import { z } from "zod";

export const initiatePaymentSchema = z.object({
  applicationId: z.string().uuid(),
});

export const confirmPaymentSchema = z.object({
  paymentId: z.string().uuid(),
  providerReferenceId: z.string().min(1, "Provider reference is required"),
});

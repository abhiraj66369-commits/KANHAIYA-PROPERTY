import { prisma } from "../config/prisma.js";
import { AppError } from "../middlewares/errorHandler.js";
import { rateCalculatorService } from "./rateCalculator.service.js";
import { randomUUID } from "crypto";

export const paymentService = {
  async initiate(applicationId: string, userId: string) {
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { property: true },
    });
    if (!application) throw new AppError("Application not found", 404);
    if (application.applicantId !== userId) throw new AppError("You do not have access to this application", 403);

    const existing = await prisma.payment.findFirst({
      where: { applicationId, status: { in: ["PENDING", "SUCCESS"] } },
    });
    if (existing) return existing;

    // Recompute fees server-side from the property record — never trust a
    // client-supplied amount, per the spec's payment business rules.
    const calc = rateCalculatorService.calculate({
      district: application.property.district,
      propertyType: application.property.propertyType,
      areaSqFt: Number(application.property.areaSqFt),
    });

    const invoiceNumber = `INV-${new Date().getFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`;

    return prisma.payment.create({
      data: {
        applicationId,
        userId,
        stampDuty: calc.stampDuty,
        registrationFee: calc.registrationCharges,
        totalAmount: calc.totalPayable,
        status: "PENDING",
        invoiceNumber,
      },
    });
  },

  /** Mock confirmation — Phase 6 swap point: verify the real Razorpay
   *  signature here instead of trusting the client's "it succeeded" call. */
  async confirm(paymentId: string, providerReferenceId: string, userId: string) {
    const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment) throw new AppError("Payment not found", 404);
    if (payment.userId !== userId) throw new AppError("You do not have access to this payment", 403);

    const updated = await prisma.payment.update({
      where: { id: paymentId },
      data: { status: "SUCCESS", providerReferenceId },
    });

    await prisma.application.update({
      where: { id: payment.applicationId },
      data: { status: "PAYMENT_COMPLETED" },
    });
    await prisma.applicationTimeline.create({
      data: { applicationId: payment.applicationId, status: "PAYMENT_COMPLETED", remarks: `Payment received: ${payment.invoiceNumber}` },
    });

    return updated;
  },

  async myPayments(userId: string) {
    return prisma.payment.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
  },
};

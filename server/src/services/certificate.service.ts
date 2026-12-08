import { prisma } from "../config/prisma.js";
import { AppError } from "../middlewares/errorHandler.js";
import { randomUUID } from "crypto";

export const certificateService = {
  async generate(applicationId: string, userId: string) {
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { payments: true, certificate: true },
    });
    if (!application) throw new AppError("Application not found", 404);
    if (application.applicantId !== userId) throw new AppError("You do not have access to this application", 403);
    if (application.status !== "APPROVED") {
      throw new AppError("Certificate can only be generated after the application is approved", 400);
    }
    const hasSuccessfulPayment = application.payments.some((p: { status: string }) => p.status === "SUCCESS");
    if (!hasSuccessfulPayment) {
      throw new AppError("Certificate can only be generated after payment is completed", 400);
    }
    if (application.certificate) return application.certificate;

    const certificateNumber = `CERT-${new Date().getFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`;

    // Phase 6 swap points: replace these placeholder URLs with a real
    // QR-code generator (e.g. `qrcode` package) and a real PDF renderer
    // (e.g. pdf-lib), both writing to Cloudinary/Supabase storage.
    const certificate = await prisma.certificate.create({
      data: {
        applicationId,
        userId,
        certificateNumber,
        qrCodeUrl: `/certificates/qr/${certificateNumber}.png`,
        pdfUrl: `/certificates/pdf/${certificateNumber}.pdf`,
      },
    });

    await prisma.application.update({ where: { id: applicationId }, data: { status: "CERTIFICATE_GENERATED" } });
    await prisma.applicationTimeline.create({
      data: { applicationId, status: "CERTIFICATE_GENERATED", remarks: `Certificate issued: ${certificateNumber}` },
    });

    return certificate;
  },

  async myCertificates(userId: string) {
    return prisma.certificate.findMany({
      where: { userId },
      include: { application: { include: { property: true } } },
      orderBy: { createdAt: "desc" },
    });
  },
};

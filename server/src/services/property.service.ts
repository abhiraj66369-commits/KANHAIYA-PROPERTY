import { AppError } from "../middlewares/errorHandler.js";
import { propertyRepository, applicationRepository } from "../repositories/property.repository.js";
import type { CreatePropertyInput } from "../validators/property.validator.js";
import { prisma } from "../config/prisma.js";

export const propertyService = {
  async registerProperty(ownerId: string, input: CreatePropertyInput) {
    const property = await propertyRepository.create(ownerId, input);
    const application = await applicationRepository.create(ownerId, property.id);

    await prisma.auditLog.create({
      data: {
        userId: ownerId,
        action: `Property application submitted: ${property.propertyCode}`,
        entityType: "Application",
        entityId: application.id,
        requestId: crypto.randomUUID(),
      },
    });

    return { property, application };
  },

  async myProperties(ownerId: string) {
    return propertyRepository.findByOwner(ownerId);
  },

  async myApplications(applicantId: string) {
    return applicationRepository.findByApplicant(applicantId);
  },

  async getApplication(id: string, requesterId: string, requesterRole: string) {
    const application = await applicationRepository.findById(id);
    if (!application) throw new AppError("Application not found", 404);

    const isOwner = application.applicantId === requesterId;
    const isStaff = ["ADMIN", "SUPER_ADMIN", "REGISTRATION_OFFICER", "VERIFICATION_OFFICER", "REVENUE_OFFICER"].includes(
      requesterRole
    );
    if (!isOwner && !isStaff) throw new AppError("You do not have access to this application", 403);

    return application;
  },

  async updateApplicationStatus(id: string, status: string, remarks: string | undefined, officerName: string) {
    return applicationRepository.updateStatus(id, status, remarks, officerName);
  },

  async listForAdmin(filter: { status?: string; search?: string }) {
    return applicationRepository.findAllForAdmin(filter);
  },
};

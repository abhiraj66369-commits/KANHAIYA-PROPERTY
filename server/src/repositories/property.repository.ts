import { prisma } from "../config/prisma.js";
import type { CreatePropertyInput } from "../validators/property.validator.js";

async function nextPropertyCode(): Promise<string> {
  const year = new Date().getFullYear();
  const count = await prisma.property.count();
  return `KPR-${year}-${String(count + 1).padStart(3, "0")}`;
}

async function nextApplicationCode(): Promise<string> {
  const year = new Date().getFullYear();
  const count = await prisma.application.count();
  return `APP-${year}-${String(count + 1).padStart(3, "0")}`;
}

export const propertyRepository = {
  async create(ownerId: string, input: CreatePropertyInput) {
    const propertyCode = await nextPropertyCode();
    return prisma.property.create({
      data: { ...input, ownerId, propertyCode },
    });
  },

  findById(id: string) {
    return prisma.property.findUnique({ where: { id } });
  },

  findByOwner(ownerId: string) {
    return prisma.property.findMany({ where: { ownerId, deletedAt: null }, orderBy: { createdAt: "desc" } });
  },
};

export const applicationRepository = {
  async create(applicantId: string, propertyId: string) {
    const applicationCode = await nextApplicationCode();
    const application = await prisma.application.create({
      data: { applicationCode, applicantId, propertyId, status: "SUBMITTED" },
    });
    await prisma.applicationTimeline.create({
      data: { applicationId: application.id, status: "SUBMITTED", remarks: "Application submitted by applicant" },
    });
    return application;
  },

  findByApplicant(applicantId: string) {
    return prisma.application.findMany({
      where: { applicantId, deletedAt: null },
      include: { property: true, timeline: { orderBy: { createdAt: "asc" } } },
      orderBy: { createdAt: "desc" },
    });
  },

  findById(id: string) {
    return prisma.application.findUnique({
      where: { id },
      include: {
        property: {
          include: {
            documents: { where: { deletedAt: null }, orderBy: { createdAt: "desc" } },
          },
        },
        applicant: { select: { id: true, fullName: true, email: true, phone: true } },
        timeline: { orderBy: { createdAt: "asc" } },
      },
    });
  },

  async updateStatus(id: string, status: string, remarks: string | undefined, officerName: string | undefined) {
    const application = await prisma.application.update({
      where: { id },
      data: { status: status as any, remarks },
    });
    await prisma.applicationTimeline.create({
      data: { applicationId: id, status: status as any, remarks, officerName },
    });
    return application;
  },

  findAllForAdmin(filter: { status?: string; search?: string }) {
    return prisma.application.findMany({
      where: {
        deletedAt: null,
        status: filter.status ? (filter.status as any) : undefined,
        OR: filter.search
          ? [
              { applicationCode: { contains: filter.search, mode: "insensitive" } },
              { property: { propertyCode: { contains: filter.search, mode: "insensitive" } } },
              { applicant: { fullName: { contains: filter.search, mode: "insensitive" } } },
            ]
          : undefined,
      },
      include: {
        property: {
          include: {
            documents: { where: { deletedAt: null }, orderBy: { createdAt: "desc" } },
          },
        },
        applicant: {
          select: { id: true, fullName: true, email: true, phone: true, village: true, district: true },
        },
        timeline: { orderBy: { createdAt: "desc" } },
      },
      orderBy: { createdAt: "desc" },
    });
  },
};

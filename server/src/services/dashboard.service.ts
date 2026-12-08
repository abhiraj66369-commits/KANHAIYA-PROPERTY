import { prisma } from "../config/prisma.js";

export const dashboardService = {
  async forUser(userId: string) {
    const [applications, properties, notifications] = await Promise.all([
      prisma.application.findMany({
        where: { applicantId: userId, deletedAt: null },
        include: { property: true },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.property.count({ where: { ownerId: userId, deletedAt: null } }),
      prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 5 }),
    ]);

    return { recentApplications: applications, totalProperties: properties, notifications };
  },

  async portalStats() {
    const [totalRegistrations, happyUsers, documentsVerified] = await Promise.all([
      prisma.property.count(),
      prisma.user.count({ where: { roleId: { not: undefined } } }),
      prisma.document.count({ where: { status: "VERIFIED" } }),
    ]);

    return {
      totalRegistrations,
      happyUsers,
      documentsVerified,
      onlineServices: 25, // static per current E-Services catalog; becomes dynamic once admin-managed services ship
    };
  },
};

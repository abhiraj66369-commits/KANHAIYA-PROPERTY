import { prisma } from "../config/prisma.js";

export const dashboardService = {
  async forUser(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, fullName: true, email: true, phone: true, district: true },
    });

    const normalizedPhone = user?.phone
      ? user.phone.replace(/[\s-]/g, "").replace(/^(\+91|91)/, "")
      : null;

    const [
      applications,
      properties,
      notifications,
      enquiries,
      supportTickets,
      activityLogs,
      services,
      landRecordSearches,
    ] = await Promise.all([
      prisma.application.findMany({
        where: { applicantId: userId, deletedAt: null },
        include: { property: true },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.property.count({ where: { ownerId: userId, deletedAt: null } }),
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.propertyEnquiry.findMany({
        where: {
          OR: [
            { userId },
            ...(user?.email
              ? [{ email: { equals: user.email, mode: "insensitive" as const } }]
              : []),
            ...(normalizedPhone ? [{ mobile: normalizedPhone }] : []),
          ],
        },
        orderBy: { createdAt: "desc" },
        take: 25,
      }),
      prisma.supportTicket.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.activityLog.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 15,
      }),
      prisma.serviceOffering.findMany({
        where: { isActive: true },
        orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
      }),
      prisma.landRecordSearchLog.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
    ]);

    return {
      userProfile: user
        ? {
            fullName: user.fullName,
            email: user.email,
            phone: user.phone,
            district: user.district,
          }
        : null,
      recentApplications: applications,
      totalProperties: properties,
      notifications,
      enquiries,
      supportTickets,
      activityLogs,
      landRecordSearches,
      services,
    };
  },

  async portalStats() {
    const [totalRegistrations, happyUsers, documentsVerified, activeServices] =
      await Promise.all([
        prisma.property.count(),
        prisma.user.count({ where: { roleId: { not: undefined } } }),
        prisma.document.count({ where: { status: "VERIFIED" } }),
        prisma.serviceOffering.count({ where: { isActive: true } }),
      ]);

    return {
      totalRegistrations,
      happyUsers,
      documentsVerified,
      onlineServices: activeServices,
    };
  },
};

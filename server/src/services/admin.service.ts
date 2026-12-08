import { prisma } from "../config/prisma.js";

export const adminService = {
  async dashboard() {
    const [totalRegistrations, pendingApprovals, totalUsers, recentApplications, statusCounts] = await Promise.all([
      prisma.property.count(),
      prisma.application.count({ where: { status: { in: ["SUBMITTED", "DOCUMENT_VERIFICATION", "UNDER_REVIEW"] } } }),
      prisma.user.count(),
      prisma.application.findMany({
        include: { property: true },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.application.groupBy({ by: ["status"], _count: true }),
    ]);

    const revenueAgg = await prisma.payment.aggregate({
      where: { status: "SUCCESS" },
      _sum: { totalAmount: true },
    });

    return {
      totalRegistrations,
      pendingApprovals,
      totalUsers,
      revenueThisMonth: revenueAgg._sum.totalAmount ?? 0,
      recentApplications,
      statusCounts: statusCounts.map((s: { status: string; _count: number }) => ({ status: s.status, count: s._count })),
    };
  },

  async listUsers(search?: string) {
    return prisma.user.findMany({
      where: {
        deletedAt: null,
        OR: search
          ? [
              { fullName: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
            ]
          : undefined,
      },
      include: { role: true, _count: { select: { properties: true } } },
      orderBy: { createdAt: "desc" },
    });
  },

  async setUserActive(userId: string, isActive: boolean, adminId: string) {
    const user = await prisma.user.update({ where: { id: userId }, data: { isActive } });
    await prisma.auditLog.create({
      data: {
        userId: adminId,
        action: `User ${isActive ? "activated" : "deactivated"}: ${user.email}`,
        entityType: "User",
        entityId: userId,
        requestId: crypto.randomUUID(),
      },
    });
    return user;
  },

  async listProperties(filter: { status?: string; search?: string }) {
    return prisma.application.findMany({
      where: {
        deletedAt: null,
        status: filter.status ? (filter.status as any) : undefined,
        property: filter.search
          ? { propertyCode: { contains: filter.search, mode: "insensitive" } }
          : undefined,
      },
      include: { property: true, applicant: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" },
    });
  },

  async approveApplication(applicationId: string, adminId: string) {
    const app = await prisma.application.update({
      where: { id: applicationId },
      data: { status: "APPROVED" },
    });
    await prisma.applicationTimeline.create({
      data: { applicationId, status: "APPROVED", remarks: "Approved by admin" },
    });
    await prisma.auditLog.create({
      data: {
        userId: adminId,
        action: "Application status updated to Approved",
        entityType: "Application",
        entityId: applicationId,
        requestId: crypto.randomUUID(),
      },
    });
    return app;
  },

  async rejectApplication(applicationId: string, adminId: string, reason: string) {
    const app = await prisma.application.update({
      where: { id: applicationId },
      data: { status: "REJECTED", remarks: reason },
    });
    await prisma.applicationTimeline.create({
      data: { applicationId, status: "REJECTED", remarks: reason },
    });
    await prisma.auditLog.create({
      data: {
        userId: adminId,
        action: "Application status updated to Rejected",
        entityType: "Application",
        entityId: applicationId,
        requestId: crypto.randomUUID(),
      },
    });
    return app;
  },

  // --- Log feeds: same shape, three different sources, all rendered by
  // the client's single ActivityLogItem component. ---

  async auditLogs() {
    const logs = await prisma.auditLog.findMany({
      include: { user: { select: { email: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return logs.map((l: { id: string; action: string; createdAt: Date; ipAddress: string | null; requestId: string; user: { email: string } | null }) => ({
      id: l.id,
      title: l.action.includes(":") ? l.action : `${l.action}${l.user ? `: ${l.user.email}` : ""}`,
      timestamp: l.createdAt,
      ipAddress: l.ipAddress,
      requestId: l.requestId,
      severity: classifyAuditSeverity(l.action),
    }));
  },

  async aiChatLogs() {
    const logs = await prisma.aiChat.findMany({
      where: { role: "user" },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return logs.map((l: { id: string; topic: string | null; createdAt: Date }) => ({
      id: l.id,
      title: l.topic ? formatTopic(l.topic) : "AI chat message received",
      timestamp: l.createdAt,
      ipAddress: null,
      requestId: l.id.slice(0, 8),
      severity: "info" as const,
    }));
  },

  async landRecordLogs() {
    const logs = await prisma.landRecordSearchLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return logs.map((l: { id: string; searchType: string; createdAt: Date }) => ({
      id: l.id,
      title: `${formatTopic(l.searchType)} accessed`,
      timestamp: l.createdAt,
      ipAddress: null,
      requestId: l.id.slice(0, 8),
      severity: "info" as const,
    }));
  },
};

function classifyAuditSeverity(action: string): "info" | "create" | "update" | "critical" {
  if (action.startsWith("User login")) return "info";
  if (action.includes("submitted")) return "create";
  if (action.includes("verified")) return "update";
  if (action.includes("Approved") || action.includes("Rejected")) return "critical";
  return "info";
}

function formatTopic(topic: string) {
  return topic
    .toLowerCase()
    .split("_")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

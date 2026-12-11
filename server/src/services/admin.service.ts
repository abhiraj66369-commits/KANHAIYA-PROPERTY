import { prisma } from "../config/prisma.js";

export const adminService = {
  async dashboard() {
    const [
      totalRegistrations,
      pendingApprovals,
      totalUsers,
      recentApplications,
      statusCounts,
      totalDocuments,
      pendingDocuments,
      verifiedDocuments,
      totalEnquiries,
      newEnquiries,
      recentEnquiries,
      activeServicesCount,
    ] = await Promise.all([
      prisma.property.count(),
      prisma.application.count({ where: { status: { in: ["SUBMITTED", "DOCUMENT_VERIFICATION", "UNDER_REVIEW"] } } }),
      prisma.user.count(),
      prisma.application.findMany({
        include: {
          property: { include: { documents: { where: { deletedAt: null } } } },
          applicant: { select: { fullName: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.application.groupBy({ by: ["status"], _count: true }),
      prisma.document.count({ where: { deletedAt: null } }),
      prisma.document.count({ where: { deletedAt: null, status: "PENDING" } }),
      prisma.document.count({ where: { deletedAt: null, status: "VERIFIED" } }),
      prisma.propertyEnquiry.count(),
      prisma.propertyEnquiry.count({ where: { status: "NEW" } }),
      prisma.propertyEnquiry.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
      prisma.serviceOffering.count({ where: { isActive: true } }),
    ]);

    const revenueAgg = await prisma.payment.aggregate({
      where: { status: "SUCCESS" },
      _sum: { totalAmount: true },
    });

    return {
      totalRegistrations,
      pendingApprovals,
      totalUsers,
      totalDocuments,
      pendingDocuments,
      verifiedDocuments,
      totalEnquiries,
      newEnquiries,
      recentEnquiries,
      activeServicesCount,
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

  async approveApplication(applicationId: string, adminId: string, remarks?: string) {
    const finalRemarks = remarks?.trim() || "Application and property details approved by admin.";
    const app = await prisma.application.update({
      where: { id: applicationId },
      data: { status: "APPROVED", remarks: finalRemarks },
    });
    await prisma.applicationTimeline.create({
      data: { applicationId, status: "APPROVED", remarks: finalRemarks, officerName: "Admin" },
    });
    await prisma.notification.create({
      data: {
        userId: app.applicantId,
        title: `Application Approved (${app.applicationCode})`,
        message: finalRemarks,
        channel: "IN_APP",
        status: "SENT",
      },
    });
    await prisma.auditLog.create({
      data: {
        userId: adminId,
        action: `Application status updated to Approved (${app.applicationCode})`,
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
      data: { applicationId, status: "REJECTED", remarks: reason, officerName: "Admin" },
    });
    await prisma.notification.create({
      data: {
        userId: app.applicantId,
        title: `Application Rejected (${app.applicationCode})`,
        message: reason,
        channel: "IN_APP",
        status: "SENT",
      },
    });
    await prisma.auditLog.create({
      data: {
        userId: adminId,
        action: `Application status updated to Rejected (${app.applicationCode})`,
        entityType: "Application",
        entityId: applicationId,
        requestId: crypto.randomUUID(),
      },
    });
    return app;
  },

  async updateApplicationStatus(applicationId: string, status: string, remarks: string | undefined, adminId: string) {
    const finalRemarks = remarks?.trim() || `Status updated to ${status.replace(/_/g, " ")}`;
    const app = await prisma.application.update({
      where: { id: applicationId },
      data: { status: status as any, remarks: finalRemarks },
    });
    await prisma.applicationTimeline.create({
      data: { applicationId, status: status as any, remarks: finalRemarks, officerName: "Admin" },
    });
    await prisma.notification.create({
      data: {
        userId: app.applicantId,
        title: `Application Update (${app.applicationCode})`,
        message: `${status.replace(/_/g, " ")}: ${finalRemarks}`,
        channel: "IN_APP",
        status: "SENT",
      },
    });
    await prisma.auditLog.create({
      data: {
        userId: adminId,
        action: `Application status updated to ${status} (${app.applicationCode})`,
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

import { apiClient } from "./apiClient";
import type { ApiResponse } from "@shared/types/api";

export interface AdminDashboardData {
  totalRegistrations: number;
  pendingApprovals: number;
  totalUsers: number;
  revenueThisMonth: number;
  recentApplications: {
    id: string;
    applicationCode: string;
    status: string;
    property: { propertyCode: string; district: string; propertyType: string; areaSqFt: string; propertyValue: string };
  }[];
  statusCounts: { status: string; count: number }[];
}

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: { name: string };
  isActive: boolean;
  createdAt: string;
  _count: { properties: number };
}

export interface AdminPropertyRow {
  id: string;
  applicationCode: string;
  status: string;
  applicant: { fullName: string };
  property: { propertyCode: string; district: string; propertyType: string; areaSqFt: string; propertyValue: string };
}

export interface AdminDocumentRow {
  id: string;
  fileName: string;
  documentType: string;
  fileSizeKb: number;
  status: string;
  uploadedBy: { fullName: string };
}

export interface LogEntry {
  id: string;
  title: string;
  timestamp: string;
  ipAddress: string | null;
  requestId: string;
  severity: "info" | "create" | "update" | "critical";
}

export const adminApi = {
  async dashboard() {
    const { data } = await apiClient.get<ApiResponse<AdminDashboardData>>("/admin/dashboard");
    return data.data!;
  },
  async listUsers(search?: string) {
    const { data } = await apiClient.get<ApiResponse<AdminUser[]>>("/admin/users", { params: { search } });
    return data.data!;
  },
  async setUserActive(userId: string, isActive: boolean) {
    const { data } = await apiClient.patch<ApiResponse<AdminUser>>(`/admin/users/${userId}/status`, { isActive });
    return data.data!;
  },
  async listProperties(filter: { status?: string; search?: string }) {
    const { data } = await apiClient.get<ApiResponse<AdminPropertyRow[]>>("/admin/properties", { params: filter });
    return data.data!;
  },
  async approveApplication(id: string) {
    const { data } = await apiClient.post<ApiResponse<unknown>>(`/admin/properties/${id}/approve`);
    return data.data;
  },
  async rejectApplication(id: string, reason: string) {
    const { data } = await apiClient.post<ApiResponse<unknown>>(`/admin/properties/${id}/reject`, { reason });
    return data.data;
  },
  async documentQueue() {
    const { data } = await apiClient.get<ApiResponse<AdminDocumentRow[]>>("/admin/documents");
    return data.data!;
  },
  async verifyDocument(id: string) {
    await apiClient.post(`/documents/admin/${id}/verify`);
  },
  async rejectDocument(id: string, reason: string) {
    await apiClient.post(`/documents/admin/${id}/reject`, { reason });
  },
  async auditLogs() {
    const { data } = await apiClient.get<ApiResponse<LogEntry[]>>("/admin/audit-logs");
    return data.data!;
  },
  async aiChatLogs() {
    const { data } = await apiClient.get<ApiResponse<LogEntry[]>>("/admin/ai-chat-logs");
    return data.data!;
  },
  async landRecordLogs() {
    const { data } = await apiClient.get<ApiResponse<LogEntry[]>>("/admin/land-record-logs");
    return data.data!;
  },
};

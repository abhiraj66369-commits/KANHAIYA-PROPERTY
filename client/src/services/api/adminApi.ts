import { apiClient } from "./apiClient";
import type { ApiResponse } from "@shared/types/api";
import type { PropertyEnquiryRecord } from "./landingApi";

export interface AdminDocumentRow {
  id: string;
  fileName: string;
  fileUrl: string;
  documentType: string;
  fileSizeKb: number;
  status: string;
  rejectionReason?: string | null;
  createdAt?: string;
  uploadedBy: { fullName: string; email?: string; phone?: string | null };
  property?: {
    id: string;
    propertyCode: string;
    district: string;
    tehsil?: string | null;
    village?: string | null;
  };
}

export interface AdminDashboardData {
  totalRegistrations: number;
  pendingApprovals: number;
  totalUsers: number;
  totalDocuments?: number;
  pendingDocuments?: number;
  verifiedDocuments?: number;
  totalEnquiries?: number;
  newEnquiries?: number;
  recentEnquiries?: PropertyEnquiryRecord[];
  activeServicesCount?: number;
  revenueThisMonth: number;
  recentApplications: {
    id: string;
    applicationCode: string;
    status: string;
    remarks?: string | null;
    createdAt?: string;
    applicant?: { fullName: string; email: string };
    property: {
      propertyCode: string;
      district: string;
      propertyType: string;
      areaSqFt: string;
      propertyValue: string;
      documents?: AdminDocumentRow[];
    };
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
  remarks?: string | null;
  createdAt: string;
  applicant: {
    id: string;
    fullName: string;
    email: string;
    phone?: string | null;
    village?: string | null;
    district?: string | null;
  };
  property: {
    id: string;
    propertyCode: string;
    district: string;
    tehsil?: string | null;
    village?: string | null;
    khataNumber?: string | null;
    khasraNumber?: string | null;
    fullAddress: string;
    sellerFullName?: string | null;
    sellerPhone?: string | null;
    propertyType: string;
    areaSqFt: string;
    propertyValue: string;
    documents: AdminDocumentRow[];
  };
  timeline?: { id: string; status: string; remarks?: string | null; createdAt: string }[];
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
  async approveApplication(id: string, remarks?: string) {
    const { data } = await apiClient.post<ApiResponse<unknown>>(`/admin/properties/${id}/approve`, { remarks });
    return data.data;
  },
  async rejectApplication(id: string, reason: string) {
    const { data } = await apiClient.post<ApiResponse<unknown>>(`/admin/properties/${id}/reject`, { reason });
    return data.data;
  },
  async updateApplicationStatus(id: string, status: string, remarks?: string) {
    const { data } = await apiClient.post<ApiResponse<unknown>>(`/admin/properties/${id}/status`, { status, remarks });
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

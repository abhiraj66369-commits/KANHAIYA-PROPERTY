import { apiClient } from "./apiClient";
import type { ApiResponse } from "@shared/types/api";
import type { Application } from "./propertyApi";
import type { PropertyEnquiryRecord, ServiceOffering } from "./landingApi";

export interface UserDashboardData {
  userProfile?: {
    fullName: string;
    email: string;
    phone: string | null;
    district: string | null;
  } | null;
  recentApplications: Application[];
  totalProperties: number;
  notifications: {
    id: string;
    title: string;
    message: string;
    readAt: string | null;
    createdAt?: string;
  }[];
  enquiries: PropertyEnquiryRecord[];
  supportTickets: {
    id: string;
    subject: string;
    message: string;
    status: string;
    createdAt: string;
  }[];
  activityLogs: {
    id: string;
    module: string;
    action: string;
    createdAt: string;
  }[];
  landRecordSearches: {
    id: string;
    searchType: string;
    query: Record<string, unknown>;
    createdAt: string;
  }[];
  services: ServiceOffering[];
}

export interface PortalStats {
  totalRegistrations: number;
  happyUsers: number;
  documentsVerified: number;
  onlineServices: number;
}

export const dashboardApi = {
  async me() {
    const { data } = await apiClient.get<ApiResponse<UserDashboardData>>("/dashboard/me");
    return data.data!;
  },

  async portalStats() {
    const { data } = await apiClient.get<ApiResponse<PortalStats>>("/dashboard/portal-stats");
    return data.data!;
  },
};

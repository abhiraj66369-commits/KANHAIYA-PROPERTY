import { apiClient } from "./apiClient";
import type { ApiResponse } from "@shared/types/api";
import type { Application } from "./propertyApi";

export interface UserDashboardData {
  recentApplications: Application[];
  totalProperties: number;
  notifications: { id: string; title: string; message: string; readAt: string | null }[];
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

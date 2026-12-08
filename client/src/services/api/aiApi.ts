import { apiClient } from "./apiClient";
import type { ApiResponse } from "@shared/types/api";

export interface AiChatResult {
  reply: string;
  topic: string | null;
  messageId: string;
}

export const aiApi = {
  async chat(sessionId: string, message: string, language: "en" | "hi") {
    const { data } = await apiClient.post<ApiResponse<AiChatResult>>("/ai/chat", { sessionId, message, language });
    return data.data!;
  },
};

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  readAt: string | null;
  createdAt: string;
}

export const notificationApi = {
  async list() {
    const { data } = await apiClient.get<ApiResponse<{ notifications: NotificationItem[]; unreadCount: number }>>(
      "/notifications"
    );
    return data.data!;
  },
  async markRead(id: string) {
    await apiClient.post(`/notifications/${id}/read`);
  },
  async markAllRead() {
    await apiClient.post("/notifications/read-all");
  },
};

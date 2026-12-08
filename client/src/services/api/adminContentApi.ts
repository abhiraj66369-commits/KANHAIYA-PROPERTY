import { apiClient } from "./apiClient";
import type { ApiResponse } from "@shared/types/api";

export interface CreateBlogPostInput {
  title: string;
  content: string;
  category?: string;
  tags: string[];
  coverImageUrl?: string;
  publish: boolean;
}

export interface AdminSupportTicket {
  id: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
  user: { fullName: string; email: string };
}

export const adminContentApi = {
  async createBlogPost(input: CreateBlogPostInput) {
    const { data } = await apiClient.post<ApiResponse<unknown>>("/blog", input);
    return data.data;
  },

  async listSupportTickets() {
    const { data } = await apiClient.get<ApiResponse<AdminSupportTicket[]>>("/support/admin");
    return data.data!;
  },
};

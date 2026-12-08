import { apiClient } from "./apiClient";
import type { ApiResponse } from "@shared/types/api";

export interface BlogPostSummary {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  tags: string[];
  coverImageUrl: string | null;
  views: number;
  likes: number;
  publishedAt: string;
  author: { fullName: string };
}

export interface BlogPostDetail extends BlogPostSummary {
  content: string;
}

export const blogApi = {
  async list() {
    const { data } = await apiClient.get<ApiResponse<BlogPostSummary[]>>("/blog");
    return data.data!;
  },
  async get(slug: string) {
    const { data } = await apiClient.get<ApiResponse<BlogPostDetail>>(`/blog/${slug}`);
    return data.data!;
  },
};

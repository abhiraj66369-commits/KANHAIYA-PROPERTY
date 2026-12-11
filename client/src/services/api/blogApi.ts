import { apiClient } from "./apiClient";
import type { ApiResponse } from "@shared/types/api";

export type BlogPostStatus = "DRAFT" | "IN_REVIEW" | "PUBLISHED";

export interface BlogPostSummary {
  id: string;
  title: string;
  titleHi: string | null;
  slug: string;
  excerpt: string | null;
  excerptHi: string | null;
  category: string | null;
  tags: string[];
  districts: string[];
  coverImageUrl: string | null;
  coverAlt: string | null;
  coverAltHi: string | null;
  readingTimeEn: number;
  readingTimeHi: number;
  views: number;
  likes: number;
  isFeatured: boolean;
  status: BlogPostStatus;
  displayOrder: number;
  lastReviewedAt: string | null;
  publishedAt: string | null;
  updatedAt: string;
  author: { fullName: string };
}

export interface BlogPostDetail extends BlogPostSummary {
  content: string;
  contentHi: string | null;
  seoTitle: string | null;
  seoTitleHi: string | null;
  seoDescription: string | null;
  seoDescriptionHi: string | null;
}

export interface VideoResource {
  id: string;
  title: string;
  titleHi: string | null;
  description: string | null;
  descriptionHi: string | null;
  youtubeId: string;
  creatorName: string;
  category: string;
  isFeatured: boolean;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
}

export interface BlogListParams {
  category?: string;
  district?: string;
  search?: string;
  sort?: "latest" | "popular";
  featured?: boolean;
}

export const blogApi = {
  async list(params?: BlogListParams) {
    const query: Record<string, string> = {};
    if (params?.category && params.category !== "All") query.category = params.category;
    if (params?.district && params.district !== "All") query.district = params.district;
    if (params?.search?.trim()) query.search = params.search.trim();
    if (params?.sort) query.sort = params.sort;
    if (params?.featured) query.featured = "true";

    const { data } = await apiClient.get<ApiResponse<BlogPostSummary[]>>("/blog", {
      params: query,
    });
    return data.data!;
  },

  async get(slug: string) {
    const { data } = await apiClient.get<ApiResponse<BlogPostDetail>>(`/blog/${slug}`);
    return data.data!;
  },

  async like(id: string) {
    const { data } = await apiClient.post<ApiResponse<{ id: string; likes: number }>>(
      `/blog/${id}/like`,
    );
    return data.data!;
  },

  async listVideos() {
    const { data } = await apiClient.get<ApiResponse<VideoResource[]>>("/blog/videos");
    return data.data!;
  },

  async subscribeNewsletter(email: string, language: "en" | "hi" = "en") {
    const { data } = await apiClient.post<
      ApiResponse<{ email: string; alreadySubscribed: boolean }>
    >("/blog/newsletter", { email, language });
    return data;
  },
};

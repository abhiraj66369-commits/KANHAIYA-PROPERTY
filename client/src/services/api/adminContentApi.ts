import { apiClient } from "./apiClient";
import type { ApiResponse } from "@shared/types/api";
import type { BlogPostDetail, BlogPostStatus, VideoResource } from "./blogApi";

export interface BlogPostPayloadInput {
  title: string;
  titleHi?: string;
  slug?: string;
  excerpt?: string;
  excerptHi?: string;
  content: string;
  contentHi?: string;
  seoTitle?: string;
  seoTitleHi?: string;
  seoDescription?: string;
  seoDescriptionHi?: string;
  category?: string;
  tags: string[];
  districts: string[];
  coverImageUrl?: string;
  coverAlt?: string;
  coverAltHi?: string;
  isFeatured?: boolean;
  status?: BlogPostStatus;
  publish?: boolean;
  displayOrder?: number;
}

export type CreateBlogPostInput = BlogPostPayloadInput;

export interface VideoResourcePayloadInput {
  title: string;
  titleHi?: string;
  description?: string;
  descriptionHi?: string;
  youtubeId: string;
  creatorName: string;
  category: string;
  isFeatured?: boolean;
  displayOrder?: number;
  isActive?: boolean;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  language: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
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
  async listAllBlogPosts() {
    const { data } = await apiClient.get<ApiResponse<BlogPostDetail[]>>("/blog/admin/all");
    return data.data!;
  },

  async createBlogPost(input: BlogPostPayloadInput) {
    const { data } = await apiClient.post<ApiResponse<BlogPostDetail>>("/blog", input);
    return data.data!;
  },

  async updateBlogPost(id: string, input: Partial<BlogPostPayloadInput>) {
    const { data } = await apiClient.patch<ApiResponse<BlogPostDetail>>(`/blog/${id}`, input);
    return data.data!;
  },

  async deleteBlogPost(id: string) {
    const { data } = await apiClient.delete<ApiResponse<null>>(`/blog/${id}`);
    return data;
  },

  async uploadBlogThumbnail(file: File) {
    const form = new FormData();
    form.append("file", file);
    const { data } = await apiClient.post<ApiResponse<{ fileUrl: string }>>(
      "/blog/upload-thumbnail",
      form,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return data.data!;
  },

  async listAllVideos() {
    const { data } = await apiClient.get<ApiResponse<VideoResource[]>>("/blog/admin/videos");
    return data.data!;
  },

  async createVideo(input: VideoResourcePayloadInput) {
    const { data } = await apiClient.post<ApiResponse<VideoResource>>(
      "/blog/admin/videos",
      input,
    );
    return data.data!;
  },

  async updateVideo(id: string, input: Partial<VideoResourcePayloadInput>) {
    const { data } = await apiClient.patch<ApiResponse<VideoResource>>(
      `/blog/admin/videos/${id}`,
      input,
    );
    return data.data!;
  },

  async deleteVideo(id: string) {
    const { data } = await apiClient.delete<ApiResponse<null>>(`/blog/admin/videos/${id}`);
    return data;
  },

  async listNewsletterSubscribers() {
    const { data } = await apiClient.get<ApiResponse<NewsletterSubscriber[]>>(
      "/blog/admin/subscribers",
    );
    return data.data!;
  },

  async listSupportTickets() {
    const { data } = await apiClient.get<ApiResponse<AdminSupportTicket[]>>("/support/admin");
    return data.data!;
  },
};

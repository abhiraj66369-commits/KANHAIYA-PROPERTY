import { apiClient } from "./apiClient";
import type { ApiResponse } from "@shared/types/api";
import type { BlogPostSummary, VideoResource } from "./blogApi";

export type ServiceAvailability =
  | "AVAILABLE"
  | "ENQUIRY_BASED"
  | "PARTNER_ASSISTED"
  | "COMING_SOON";

export type EnquiryType =
  | "GENERAL_CONSULTATION"
  | "BUY_SELL_RENT"
  | "CONSTRUCTION"
  | "SURVEY_AMIN"
  | "DOCUMENTATION"
  | "DISTRICT_ENQUIRY";

export type EnquiryStatus =
  | "NEW"
  | "CONTACTED"
  | "UNDER_REVIEW"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CLOSED";

export interface ServiceOffering {
  id: string;
  slug: string;
  category: string;
  title: string;
  shortDesc: string;
  features: string[];
  ctaLabel: string;
  ctaRoute: string;
  imageUrl: string;
  availability: ServiceAvailability;
  isFeaturedOnHome: boolean;
  displayOrder: number;
  isActive: boolean;
}

export interface PortalNotice {
  id: string;
  title: string;
  category: string;
  summary: string;
  sourceName: string | null;
  sourceUrl: string | null;
  isExternal: boolean;
  publishedDate: string;
  displayOrder: number;
  isActive: boolean;
}

export interface PortalFaq {
  id: string;
  question: string;
  answer: string;
  category: string;
  displayOrder: number;
  isActive: boolean;
}

export interface ClientTestimonial {
  id: string;
  clientName: string;
  district: string;
  serviceReceived: string;
  rating: number;
  reviewText: string;
  photoUrl: string | null;
  isVerified: boolean;
  isApproved: boolean;
  displayOrder: number;
}

export interface DistrictCoverage {
  id: string;
  districtName: string;
  districtHi: string;
  division: string;
  isHeadOffice: boolean;
  availability: ServiceAvailability;
  availableServices: string[];
  notes: string | null;
}

export interface PropertyEnquiryInput {
  _hp?: string;
  enquiryType?: EnquiryType;
  fullName: string;
  mobile: string;
  email?: string;
  district: string;
  locality?: string;
  propertyCategory?: string;
  propertyType?: string;
  budgetRange?: string;
  plotAreaSqFt?: number;
  builtUpAreaSqFt?: number;
  floors?: number;
  qualityPreference?: string;
  serviceCategory?: string;
  preferredContact?: "Call" | "WhatsApp" | "Email";
  requirementText: string;
  consentAccepted: boolean;
}

export interface PropertyEnquiryRecord {
  id: string;
  enquiryType: EnquiryType;
  status: EnquiryStatus;
  fullName: string;
  mobile: string;
  email: string | null;
  district: string;
  locality: string | null;
  propertyCategory: string | null;
  propertyType: string | null;
  budgetRange: string | null;
  plotAreaSqFt: number | null;
  builtUpAreaSqFt: number | null;
  floors: number | null;
  qualityPreference: string | null;
  serviceCategory: string | null;
  preferredContact: string;
  requirementText: string;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LandingOverviewResponse {
  services: ServiceOffering[];
  notices: PortalNotice[];
  faqs: PortalFaq[];
  testimonials: ClientTestimonial[];
  districts: DistrictCoverage[];
  latestPosts: BlogPostSummary[];
  videos: VideoResource[];
}

export const landingApi = {
  async getOverview() {
    const { data } =
      await apiClient.get<ApiResponse<LandingOverviewResponse>>("/landing/overview");
    return data.data!;
  },

  async submitEnquiry(payload: PropertyEnquiryInput) {
    const { data } = await apiClient.post<
      ApiResponse<{ id: string; enquiryType: EnquiryType; status: EnquiryStatus; district: string }>
    >("/landing/enquiries", payload);
    return data;
  },

  // Admin methods
  async getAdminOverview() {
    const { data } = await apiClient.get<
      ApiResponse<{
        services: ServiceOffering[];
        notices: PortalNotice[];
        faqs: PortalFaq[];
        testimonials: ClientTestimonial[];
        districts: DistrictCoverage[];
        enquiries: PropertyEnquiryRecord[];
      }>
    >("/landing/admin/overview");
    return data.data!;
  },

  async listEnquiries(params?: {
    status?: string;
    district?: string;
    enquiryType?: string;
    search?: string;
  }) {
    const { data } = await apiClient.get<ApiResponse<PropertyEnquiryRecord[]>>(
      "/landing/admin/enquiries",
      { params },
    );
    return data.data!;
  },

  async updateEnquiry(
    id: string,
    payload: { status?: EnquiryStatus; adminNotes?: string },
  ) {
    const { data } = await apiClient.patch<ApiResponse<PropertyEnquiryRecord>>(
      `/landing/admin/enquiries/${id}`,
      payload,
    );
    return data.data!;
  },

  async createService(payload: Partial<ServiceOffering>) {
    const { data } = await apiClient.post<ApiResponse<ServiceOffering>>(
      "/landing/admin/services",
      payload,
    );
    return data.data!;
  },

  async updateService(id: string, payload: Partial<ServiceOffering>) {
    const { data } = await apiClient.patch<ApiResponse<ServiceOffering>>(
      `/landing/admin/services/${id}`,
      payload,
    );
    return data.data!;
  },

  async deleteService(id: string) {
    return apiClient.delete(`/landing/admin/services/${id}`);
  },

  async createNotice(payload: Partial<PortalNotice>) {
    const { data } = await apiClient.post<ApiResponse<PortalNotice>>(
      "/landing/admin/notices",
      payload,
    );
    return data.data!;
  },

  async updateNotice(id: string, payload: Partial<PortalNotice>) {
    const { data } = await apiClient.patch<ApiResponse<PortalNotice>>(
      `/landing/admin/notices/${id}`,
      payload,
    );
    return data.data!;
  },

  async deleteNotice(id: string) {
    return apiClient.delete(`/landing/admin/notices/${id}`);
  },

  async createFaq(payload: Partial<PortalFaq>) {
    const { data } = await apiClient.post<ApiResponse<PortalFaq>>(
      "/landing/admin/faqs",
      payload,
    );
    return data.data!;
  },

  async updateFaq(id: string, payload: Partial<PortalFaq>) {
    const { data } = await apiClient.patch<ApiResponse<PortalFaq>>(
      `/landing/admin/faqs/${id}`,
      payload,
    );
    return data.data!;
  },

  async deleteFaq(id: string) {
    return apiClient.delete(`/landing/admin/faqs/${id}`);
  },

  async createTestimonial(payload: Partial<ClientTestimonial>) {
    const { data } = await apiClient.post<ApiResponse<ClientTestimonial>>(
      "/landing/admin/testimonials",
      payload,
    );
    return data.data!;
  },

  async updateTestimonial(id: string, payload: Partial<ClientTestimonial>) {
    const { data } = await apiClient.patch<ApiResponse<ClientTestimonial>>(
      `/landing/admin/testimonials/${id}`,
      payload,
    );
    return data.data!;
  },

  async deleteTestimonial(id: string) {
    return apiClient.delete(`/landing/admin/testimonials/${id}`);
  },

  async updateDistrictCoverage(id: string, payload: Partial<DistrictCoverage>) {
    const { data } = await apiClient.patch<ApiResponse<DistrictCoverage>>(
      `/landing/admin/districts/${id}`,
      payload,
    );
    return data.data!;
  },
};


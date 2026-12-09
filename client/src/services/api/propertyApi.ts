import { apiClient } from "./apiClient";
import type { ApiResponse } from "@shared/types/api";

export interface PropertyRegistrationInput {
  propertyType: string;
  district: string;
  tehsil: string;
  village: string;
  khataNumber?: string;
  khasraNumber?: string;
  areaSqFt: number;
  propertyValue: number;
  fullAddress: string;
  sellerFullName: string;
  sellerPhone: string;
}

export interface UploadedDocument {
  id: string;
  documentType: string;
  fileName: string;
  fileUrl: string;
  fileSizeKb: number;
  status: string;
  rejectionReason?: string | null;
  createdAt: string;
}

export interface Property {
  id: string;
  propertyCode: string;
  district: string;
  tehsil?: string | null;
  village?: string | null;
  khataNumber?: string | null;
  khasraNumber?: string | null;
  fullAddress?: string;
  sellerFullName?: string | null;
  sellerPhone?: string | null;
  propertyType: string;
  areaSqFt: string;
  propertyValue: string;
  documents?: UploadedDocument[];
}

export interface Application {
  id: string;
  applicationCode: string;
  status: string;
  remarks?: string | null;
  property: Property;
  timeline?: { id: string; status: string; remarks: string | null; officerName?: string | null; createdAt: string }[];
  createdAt: string;
}

export const propertyApi = {
  async register(input: PropertyRegistrationInput) {
    const { data } = await apiClient.post<ApiResponse<{ property: Property; application: Application }>>(
      "/properties",
      input
    );
    return data.data!;
  },

  async myApplications() {
    const { data } = await apiClient.get<ApiResponse<Application[]>>("/applications");
    return data.data!;
  },

  async getApplication(id: string) {
    const { data } = await apiClient.get<ApiResponse<Application>>(`/applications/${id}`);
    return data.data!;
  },
};

export const documentApi = {
  async upload(propertyId: string, documentType: string, file: File) {
    const formData = new FormData();
    formData.append("propertyId", propertyId);
    formData.append("documentType", documentType);
    formData.append("file", file);
    const { data } = await apiClient.post<ApiResponse<UploadedDocument>>("/documents", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.data!;
  },
};

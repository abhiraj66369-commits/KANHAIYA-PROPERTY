import { apiClient } from "./apiClient";
import type { ApiResponse } from "@shared/types/api";

export interface UserProfile {
  id: string;
  fullName: string;
  fatherName: string | null;
  email: string;
  phone: string | null;
  profilePhotoUrl: string | null;
  village: string | null;
  policeStation: string | null;
  postOffice: string | null;
  district: string | null;
  state: string | null;
  pincode: string | null;
  address: string | null;
  aadhaarNumber: string | null;
  panNumber: string | null;
  createdAt: string;
}

export type UpdateProfileInput = Partial<
  Pick<
    UserProfile,
    "fullName" | "fatherName" | "phone" | "village" | "policeStation" | "postOffice" | "district" | "state" | "pincode" | "address"
  >
>;

export const userApi = {
  async me() {
    const { data } = await apiClient.get<ApiResponse<UserProfile>>("/users/me");
    return data.data!;
  },

  async updateProfile(input: UpdateProfileInput) {
    const { data } = await apiClient.patch<ApiResponse<UserProfile>>("/users/me", input);
    return data.data!;
  },

  async uploadPhoto(file: File) {
    const formData = new FormData();
    formData.append("photo", file);
    const { data } = await apiClient.post<ApiResponse<UserProfile>>("/users/me/photo", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.data!;
  },
};

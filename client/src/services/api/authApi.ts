import { apiClient } from "./apiClient";
import type { ApiResponse } from "@shared/types/api";

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  permissions: string[];
}

interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}

export interface RegisterInput {
  fullName: string;
  fatherName: string;
  email: string;
  phone: string;
  village: string;
  policeStation: string;
  postOffice: string;
  district: string;
  state: string;
  pincode: string;
  password: string;
  photo?: File | null;
}

export interface GoogleRegisterInput {
  googleToken: string;
  fullName: string;
  fatherName: string;
  phone: string;
  village: string;
  policeStation: string;
  postOffice: string;
  district: string;
  state: string;
  pincode: string;
  photo?: File | null;
}

export const authApi = {
  async login(email: string, password: string) {
    const { data } = await apiClient.post<ApiResponse<LoginResponse>>("/auth/login", { email, password });
    return data.data!;
  },

  async register(input: RegisterInput) {
    const formData = new FormData();
    formData.append("fullName", input.fullName);
    formData.append("fatherName", input.fatherName);
    formData.append("email", input.email);
    formData.append("phone", input.phone);
    formData.append("village", input.village);
    formData.append("policeStation", input.policeStation);
    formData.append("postOffice", input.postOffice);
    formData.append("district", input.district);
    formData.append("state", input.state);
    formData.append("pincode", input.pincode);
    formData.append("password", input.password);
    if (input.photo) formData.append("photo", input.photo);

    const { data } = await apiClient.post<ApiResponse<{ userId: string; email: string }>>("/auth/register", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.data!;
  },

  async verifyOtp(userId: string, code: string, purpose: "EMAIL_VERIFY" | "LOGIN" | "PASSWORD_RESET") {
    const { data } = await apiClient.post<ApiResponse<{ verified: boolean }>>("/auth/verify-otp", {
      userId,
      code,
      purpose,
    });
    return data.data!;
  },

  async resendOtp(email: string, purpose: "EMAIL_VERIFY" | "LOGIN" | "PASSWORD_RESET" = "EMAIL_VERIFY") {
    const { data } = await apiClient.post<ApiResponse<{ userId: string; email: string }>>("/auth/resend-otp", {
      email,
      purpose,
    });
    return data.data!;
  },

  async forgotPassword(email: string) {
    await apiClient.post("/auth/forgot-password", { email });
  },

  async resetPassword(email: string, code: string, newPassword: string) {
    await apiClient.post("/auth/reset-password", { email, code, newPassword });
  },

  async changePassword(currentPassword: string, newPassword: string) {
    await apiClient.post("/auth/change-password", { currentPassword, newPassword });
  },

  async me() {
    const { data } = await apiClient.get<ApiResponse<AuthUser>>("/auth/me");
    return data.data!;
  },

  async logout() {
    await apiClient.post("/auth/logout");
  },

  getGoogleAuthUrl(mode: "login" | "register") {
    const base = (apiClient.defaults.baseURL ?? "http://localhost:4000/api/v1").replace(/\/+$/, "");
    const origin = typeof window !== "undefined" ? `&origin=${encodeURIComponent(window.location.origin)}` : "";
    return `${base}/auth/google?mode=${mode}${origin}`;
  },

  async getGoogleRegisterProfile(token: string) {
    const { data } = await apiClient.get<
      ApiResponse<{ email: string; fullName: string; picture: string | null }>
    >("/auth/google/profile", { params: { token } });
    return data.data!;
  },

  async exchangeGoogleCode(code: string) {
    const { data } = await apiClient.post<ApiResponse<LoginResponse>>("/auth/google/exchange", { code });
    return data.data!;
  },

  async registerWithGoogle(input: GoogleRegisterInput) {
    const formData = new FormData();
    formData.append("googleToken", input.googleToken);
    formData.append("fullName", input.fullName);
    formData.append("fatherName", input.fatherName);
    formData.append("phone", input.phone);
    formData.append("village", input.village);
    formData.append("policeStation", input.policeStation);
    formData.append("postOffice", input.postOffice);
    formData.append("district", input.district);
    formData.append("state", input.state);
    formData.append("pincode", input.pincode);
    if (input.photo) formData.append("photo", input.photo);

    const { data } = await apiClient.post<ApiResponse<LoginResponse>>("/auth/google/register", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.data!;
  },
};

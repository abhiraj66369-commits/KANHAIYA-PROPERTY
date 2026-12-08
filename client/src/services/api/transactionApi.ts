import { apiClient } from "./apiClient";
import type { ApiResponse } from "@shared/types/api";

export interface Payment {
  id: string;
  applicationId: string;
  stampDuty: string;
  registrationFee: string;
  totalAmount: string;
  status: string;
  invoiceNumber: string | null;
  providerReferenceId: string | null;
  createdAt: string;
}

export interface Appointment {
  id: string;
  applicationId: string;
  officeName: string;
  appointmentDate: string;
  timeSlot: string;
  tokenNumber: string;
  status: string;
}

export interface Certificate {
  id: string;
  applicationId: string;
  certificateNumber: string;
  qrCodeUrl: string;
  pdfUrl: string;
  createdAt: string;
  application?: { property: { propertyCode: string; district: string } };
}

export const paymentApi = {
  async initiate(applicationId: string) {
    const { data } = await apiClient.post<ApiResponse<Payment>>("/payments/initiate", { applicationId });
    return data.data!;
  },
  async confirm(paymentId: string, providerReferenceId: string) {
    const { data } = await apiClient.post<ApiResponse<Payment>>("/payments/confirm", { paymentId, providerReferenceId });
    return data.data!;
  },
  async myPayments() {
    const { data } = await apiClient.get<ApiResponse<Payment[]>>("/payments");
    return data.data!;
  },
};

export const appointmentApi = {
  async book(input: { applicationId: string; officeName: string; appointmentDate: string; timeSlot: string }) {
    const { data } = await apiClient.post<ApiResponse<Appointment>>("/appointments", input);
    return data.data!;
  },
  async myAppointments() {
    const { data } = await apiClient.get<ApiResponse<Appointment[]>>("/appointments");
    return data.data!;
  },
  async cancel(id: string) {
    const { data } = await apiClient.post<ApiResponse<Appointment>>(`/appointments/${id}/cancel`);
    return data.data!;
  },
};

export const certificateApi = {
  async generate(applicationId: string) {
    const { data } = await apiClient.post<ApiResponse<Certificate>>("/certificates/generate", { applicationId });
    return data.data!;
  },
  async myCertificates() {
    const { data } = await apiClient.get<ApiResponse<Certificate[]>>("/certificates");
    return data.data!;
  },
};

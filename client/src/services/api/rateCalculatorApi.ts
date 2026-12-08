import { apiClient } from "./apiClient";
import type { ApiResponse } from "@shared/types/api";

export interface RateCalculationResult {
  marketRatePerSqFt: number;
  propertyValue: number;
  stampDuty: number;
  registrationCharges: number;
  totalPayable: number;
  stampDutyRatePercent: number;
  registrationFeeRatePercent: number;
}

export const rateCalculatorApi = {
  async calculate(input: {
    district: string;
    tehsil?: string;
    village?: string;
    propertyType: string;
    areaSqFt: number;
  }) {
    const { data } = await apiClient.post<ApiResponse<RateCalculationResult>>("/rate-calculator", input);
    return data.data!;
  },

  async getLocations() {
    const { data } = await apiClient.get<ApiResponse<{ districts: string[]; locations: Record<string, Record<string, string[]>> }>>(
      "/rate-calculator/locations"
    );
    return data.data!;
  },
};

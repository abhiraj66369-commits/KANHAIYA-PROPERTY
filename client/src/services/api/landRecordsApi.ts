import { apiClient } from "./apiClient";
import type { ApiResponse } from "@shared/types/api";

export interface LandRecordResult {
  khataNumber: string;
  khasraNumber: string;
  ownerName: string;
  village: string;
  district: string;
  areaSqFt: number;
  recordType: string;
  isDemoData: true;
}

export const landRecordsApi = {
  async search(input: { searchType: string; district: string; tehsil?: string; khataOrPlotOrOwner?: string }) {
    const { data } = await apiClient.post<ApiResponse<{ results: LandRecordResult[]; mode: "mock" | "live" }>>(
      "/land-records/search",
      input
    );
    return data.data!;
  },
};

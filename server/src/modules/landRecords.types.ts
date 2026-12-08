export interface LandRecordQuery {
  district: string;
  tehsil?: string;
  khataOrPlotOrOwner?: string;
}

export interface LandRecordResult {
  khataNumber: string;
  khasraNumber: string;
  ownerName: string;
  village: string;
  district: string;
  areaSqFt: number;
  recordType: "ROR" | "KHATA_KHASRA" | "OWNERSHIP" | "MAP";
  isDemoData: true; // always true until LAND_RECORDS_MODE=live with real credentials
}

/** Any adapter (mock or a future official government API client) implements this. */
export interface LandRecordsAdapter {
  search(query: LandRecordQuery): Promise<LandRecordResult[]>;
}

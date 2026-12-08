import type { LandRecordQuery, LandRecordResult, LandRecordsAdapter } from "./landRecords.types.js";

const SAMPLE_OWNERS = ["Rajesh Kumar", "Priya Sharma", "Amit Singh", "Sunita Devi", "Mohan Lal"];

/** Deterministic demo generator — same query always returns the same
 *  sample records, so the UI feels stable across repeated searches
 *  without ever claiming to be a real government record. */
export class MockLandRecordsAdapter implements LandRecordsAdapter {
  async search(query: LandRecordQuery): Promise<LandRecordResult[]> {
    if (!query.district) return [];

    const seed = (query.district + (query.khataOrPlotOrOwner ?? "")).length;
    const count = query.khataOrPlotOrOwner ? 1 : 3;

    return Array.from({ length: count }, (_, i) => {
      const khata = 100 + ((seed + i * 7) % 900);
      const khasra = 200 + ((seed + i * 13) % 800);
      return {
        khataNumber: `KH-${khata}`,
        khasraNumber: `KS-${khasra}`,
        ownerName: query.khataOrPlotOrOwner || SAMPLE_OWNERS[(seed + i) % SAMPLE_OWNERS.length],
        village: query.tehsil ? `${query.tehsil} Village ${i + 1}` : `Sample Village ${i + 1}`,
        district: query.district,
        areaSqFt: 800 + ((seed + i * 37) % 4000),
        recordType: "ROR" as const,
        isDemoData: true as const,
      };
    });
  }
}

export const landRecordsAdapter: LandRecordsAdapter = new MockLandRecordsAdapter();

// Phase 5 swap point: when LAND_RECORDS_MODE=live and an official integration
// is configured, replace the export above with a real adapter implementing
// the same LandRecordsAdapter interface. No calling code changes.

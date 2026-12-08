import { prisma } from "../config/prisma.js";
import { landRecordsAdapter } from "../modules/landRecords.mockAdapter.js";
import type { LandRecordQuery } from "../modules/landRecords.types.js";
import { env } from "../config/env.js";

export const landRecordsService = {
  async search(searchType: string, query: LandRecordQuery, userId: string | undefined) {
    const results = await landRecordsAdapter.search(query);

    await prisma.landRecordSearchLog.create({
      data: {
        userId,
        searchType,
        query: query as unknown as object,
        resultMode: env.LAND_RECORDS_MODE,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId,
        module: "LAND_RECORDS",
        action: `${searchType} search: ${query.khataOrPlotOrOwner || query.district}`,
        requestId: crypto.randomUUID(),
      },
    });

    return { results, mode: env.LAND_RECORDS_MODE };
  },
};

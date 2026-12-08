import { Router } from "express";
import { z } from "zod";
import { landRecordsService } from "../services/landRecords.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { attachUserIfPresent } from "../middlewares/requireAuth.js";

const searchSchema = z.object({
  searchType: z.enum(["ROR", "KHATA_KHASRA", "OWNERSHIP", "MAP", "VERIFICATION"]),
  district: z.string().min(1, "Select a district"),
  tehsil: z.string().optional(),
  khataOrPlotOrOwner: z.string().optional(),
});

export const landRecordsRouter = Router();

landRecordsRouter.use(attachUserIfPresent);

landRecordsRouter.post(
  "/search",
  asyncHandler(async (req, res) => {
    const input = searchSchema.parse(req.body);
    const { results, mode } = await landRecordsService.search(
      input.searchType,
      { district: input.district, tehsil: input.tehsil, khataOrPlotOrOwner: input.khataOrPlotOrOwner },
      req.user?.userId
    );
    sendSuccess(res, { results, mode }, mode === "mock" ? "Demonstration data returned" : "Records fetched");
  })
);

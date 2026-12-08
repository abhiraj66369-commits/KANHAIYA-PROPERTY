import { z } from "zod";

export const rateCalculatorSchema = z.object({
  district: z.string().min(1, "Select a district"),
  tehsil: z.string().min(1, "Select a tehsil").optional(),
  village: z.string().min(1, "Select a village/area").optional(),
  propertyType: z.enum(["RESIDENTIAL", "COMMERCIAL", "AGRICULTURAL", "FLAT_APARTMENT", "INDUSTRIAL"]),
  areaSqFt: z.coerce.number().positive("Area must be greater than 0").max(1_000_000),
});

export type RateCalculatorInput = z.infer<typeof rateCalculatorSchema>;

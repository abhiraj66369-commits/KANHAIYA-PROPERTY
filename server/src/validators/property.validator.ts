import { z } from "zod";

export const createPropertySchema = z.object({
  propertyType: z.enum(["RESIDENTIAL", "COMMERCIAL", "AGRICULTURAL", "FLAT_APARTMENT", "INDUSTRIAL"]),
  district: z.string().min(1, "District is required"),
  tehsil: z.string().min(1, "Tehsil is required"),
  village: z.string().min(1, "Village/Area is required"),
  khataNumber: z.string().optional(),
  khasraNumber: z.string().optional(),
  areaSqFt: z.coerce.number().positive("Area must be greater than 0"),
  propertyValue: z.coerce.number().positive("Property value must be greater than 0"),
  fullAddress: z.string().min(10, "Enter the complete address"),
  sellerFullName: z.string().min(2, "Seller name is required"),
  sellerPhone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
});

export const createApplicationSchema = z.object({
  propertyId: z.string().uuid(),
});

export type CreatePropertyInput = z.infer<typeof createPropertySchema>;

import { describe, it, expect } from "vitest";
import { rateCalculatorService } from "../services/rateCalculator.service.js";

describe("rateCalculatorService.calculate", () => {
  it("computes stamp duty at 7% and registration fee at 1% of property value", () => {
    const result = rateCalculatorService.calculate({
      district: "Patna",
      propertyType: "RESIDENTIAL",
      areaSqFt: 1000,
    });

    expect(result.marketRatePerSqFt).toBe(4500); // Patna base rate, RESIDENTIAL multiplier = 1
    expect(result.propertyValue).toBe(4_500_000);
    expect(result.stampDuty).toBe(315_000); // 7%
    expect(result.registrationCharges).toBe(45_000); // 1%
    expect(result.totalPayable).toBe(360_000);
  });

  it("applies the commercial multiplier on top of the district base rate", () => {
    const residential = rateCalculatorService.calculate({
      district: "Gaya",
      propertyType: "RESIDENTIAL",
      areaSqFt: 500,
    });
    const commercial = rateCalculatorService.calculate({
      district: "Gaya",
      propertyType: "COMMERCIAL",
      areaSqFt: 500,
    });

    expect(commercial.marketRatePerSqFt).toBeGreaterThan(residential.marketRatePerSqFt);
    expect(commercial.propertyValue).toBeGreaterThan(residential.propertyValue);
  });

  it("throws for an unconfigured district instead of silently returning zero", () => {
    expect(() =>
      rateCalculatorService.calculate({
        district: "NotARealDistrict",
        propertyType: "RESIDENTIAL",
        areaSqFt: 1000,
      })
    ).toThrow(/No market rate configured/);
  });
});

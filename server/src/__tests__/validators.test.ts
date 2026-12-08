import { describe, it, expect } from "vitest";
import { registerSchema, loginSchema, resetPasswordSchema, changePasswordSchema } from "../validators/auth.validator.js";
import { rateCalculatorSchema } from "../validators/rateCalculator.validator.js";
import { createPropertySchema } from "../validators/property.validator.js";

describe("auth.validator", () => {
  it("rejects a weak password", () => {
    const result = registerSchema.safeParse({
      fullName: "Test User",
      email: "test@example.com",
      password: "weak",
    });
    expect(result.success).toBe(false);
  });

  it("accepts a valid registration payload", () => {
    const result = registerSchema.safeParse({
      fullName: "Test User",
      fatherName: "Test Father",
      email: "test@example.com",
      phone: "9876543210",
      village: "Danapur",
      policeStation: "Danapur PS",
      postOffice: "Danapur PO",
      district: "Patna",
      state: "Bihar",
      pincode: "800001",
      password: "StrongPass1",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid email on login", () => {
    const result = loginSchema.safeParse({ email: "not-an-email", password: "x" });
    expect(result.success).toBe(false);
  });
});

describe("resetPassword / changePassword validators", () => {
  it("rejects a reset code that isn't 6 digits", () => {
    const result = resetPasswordSchema.safeParse({
      email: "test@example.com",
      code: "123",
      newPassword: "StrongPass1",
    });
    expect(result.success).toBe(false);
  });

  it("accepts a valid reset payload", () => {
    const result = resetPasswordSchema.safeParse({
      email: "test@example.com",
      code: "123456",
      newPassword: "StrongPass1",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a weak new password on change-password", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "whatever",
      newPassword: "weak",
    });
    expect(result.success).toBe(false);
  });
});

describe("rateCalculator.validator", () => {
  it("rejects a negative area", () => {
    const result = rateCalculatorSchema.safeParse({
      district: "Patna",
      propertyType: "RESIDENTIAL",
      areaSqFt: -100,
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid property type", () => {
    const result = rateCalculatorSchema.safeParse({
      district: "Patna",
      propertyType: "NOT_A_TYPE",
      areaSqFt: 1000,
    });
    expect(result.success).toBe(false);
  });
});

describe("property.validator", () => {
  it("rejects a seller phone that isn't a valid Indian mobile number", () => {
    const result = createPropertySchema.safeParse({
      propertyType: "RESIDENTIAL",
      district: "Patna",
      tehsil: "Patna Sadar",
      village: "Danapur",
      areaSqFt: 1000,
      propertyValue: 500000,
      fullAddress: "123 Sample Street, Patna, Bihar",
      sellerFullName: "Test Seller",
      sellerPhone: "12345",
    });
    expect(result.success).toBe(false);
  });
});

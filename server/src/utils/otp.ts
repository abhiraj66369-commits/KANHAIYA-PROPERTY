import { randomInt } from "crypto";
import { env } from "../config/env.js";

export function generateOtpCode(): string {
  return String(randomInt(100000, 999999));
}

export function otpExpiryDate(): Date {
  const minutes = Number(process.env.OTP_EXPIRY_MINUTES ?? 10);
  return new Date(Date.now() + minutes * 60 * 1000);
}

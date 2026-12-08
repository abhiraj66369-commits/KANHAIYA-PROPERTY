import { z } from "zod";

export const resendOtpSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  purpose: z.enum(["EMAIL_VERIFY", "LOGIN", "PASSWORD_RESET"]).default("EMAIL_VERIFY"),
});

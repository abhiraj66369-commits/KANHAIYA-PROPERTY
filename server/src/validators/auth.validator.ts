import { z } from "zod";

export const registerSchema = z.object({
  fullName: z.string().min(2, "Full name is too short").max(100),
  fatherName: z.string().min(2, "Father's name is too short").max(100),
  email: z.string().email("Enter a valid email address"),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  village: z.string().min(2, "Enter your village/town"),
  policeStation: z.string().min(2, "Enter your police station"),
  postOffice: z.string().min(2, "Enter your post office"),
  district: z.string().min(2, "Enter your district"),
  state: z.string().min(2, "Enter your state"),
  pincode: z.string().regex(/^\d{6}$/, "Pincode must be exactly 6 digits"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password needs at least one uppercase letter")
    .regex(/[0-9]/, "Password needs at least one number"),
});

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const verifyOtpSchema = z.object({
  userId: z.string().uuid(),
  code: z.string().length(6, "OTP must be 6 digits"),
  purpose: z.enum(["EMAIL_VERIFY", "LOGIN", "PASSWORD_RESET"]),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export const resetPasswordSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  code: z.string().length(6, "OTP must be 6 digits"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password needs at least one uppercase letter")
    .regex(/[0-9]/, "Password needs at least one number"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password needs at least one uppercase letter")
    .regex(/[0-9]/, "Password needs at least one number"),
});

export const googleRegisterSchema = z.object({
  googleToken: z.string().min(1, "Google verification token is required"),
  fullName: z.string().min(2, "Full name is too short").max(100),
  fatherName: z.string().min(2, "Father's name is too short").max(100),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  village: z.string().min(2, "Enter your village/town"),
  policeStation: z.string().min(2, "Enter your police station"),
  postOffice: z.string().min(2, "Enter your post office"),
  district: z.string().min(2, "Enter your district"),
  state: z.string().min(2, "Enter your state"),
  pincode: z.string().regex(/^\d{6}$/, "Pincode must be exactly 6 digits"),
});

export const googleExchangeSchema = z.object({
  code: z.string().min(1, "Google sign-in code is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type GoogleRegisterInput = z.infer<typeof googleRegisterSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;

import type { Request, Response } from "express";
import { authService } from "../services/auth.service.js";
import { loginSchema, registerSchema, verifyOtpSchema, refreshTokenSchema, forgotPasswordSchema, resetPasswordSchema, changePasswordSchema } from "../validators/auth.validator.js";
import { resendOtpSchema } from "../validators/resendOtp.validator.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { env } from "../config/env.js";

const REFRESH_COOKIE = "kanhaiya_refresh_token";
const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/api/v1/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const authController = {
  async register(req: Request, res: Response) {
    const input = registerSchema.parse(req.body);
    const result = await authService.register(input, req.file);
    sendSuccess(res, result, "Registered successfully. Check your email for the OTP.", 201);
  },

  async verifyOtp(req: Request, res: Response) {
    const input = verifyOtpSchema.parse(req.body);
    const result = await authService.verifyOtp(input.userId, input.code, input.purpose);
    sendSuccess(res, result, "OTP verified successfully");
  },

  async resendOtp(req: Request, res: Response) {
    const input = resendOtpSchema.parse(req.body);
    const result = await authService.resendOtp(input.email, input.purpose);
    sendSuccess(res, result, "A new OTP has been generated. Check the server console in dev mode.");
  },

  async login(req: Request, res: Response) {
    const input = loginSchema.parse(req.body);
    const { accessToken, refreshToken, user } = await authService.login(input, {
      userAgent: req.headers["user-agent"],
      ipAddress: req.ip,
    });

    res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions);
    sendSuccess(res, { accessToken, user }, "Login successful");
  },

  async refresh(req: Request, res: Response) {
    const token = req.cookies?.[REFRESH_COOKIE] ?? refreshTokenSchema.parse(req.body).refreshToken;
    const { accessToken, refreshToken } = await authService.refresh(token);

    res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions);
    sendSuccess(res, { accessToken }, "Token refreshed");
  },

  async logout(req: Request, res: Response) {
    const token = req.cookies?.[REFRESH_COOKIE];
    if (token) await authService.logout(token);
    res.clearCookie(REFRESH_COOKIE, { path: "/api/v1/auth" });
    sendSuccess(res, null, "Logged out successfully");
  },

  async me(req: Request, res: Response) {
    const user = await authService.getCurrentUser(req.user!.userId);
    sendSuccess(res, user, "Current user");
  },

  async forgotPassword(req: Request, res: Response) {
    const input = forgotPasswordSchema.parse(req.body);
    await authService.forgotPassword(input.email);
    sendSuccess(res, null, "If an account exists with this email, a reset code has been sent.");
  },

  async resetPassword(req: Request, res: Response) {
    const input = resetPasswordSchema.parse(req.body);
    const result = await authService.resetPassword(input.email, input.code, input.newPassword);
    sendSuccess(res, result, "Password reset successfully. Please log in.");
  },

  async changePassword(req: Request, res: Response) {
    const input = changePasswordSchema.parse(req.body);
    const result = await authService.changePassword(req.user!.userId, input.currentPassword, input.newPassword);
    sendSuccess(res, result, "Password changed successfully");
  },
};

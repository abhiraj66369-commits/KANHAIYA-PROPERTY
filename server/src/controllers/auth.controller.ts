import type { Request, Response } from "express";
import { authService } from "../services/auth.service.js";
import {
  loginSchema,
  registerSchema,
  verifyOtpSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  googleRegisterSchema,
  googleExchangeSchema,
} from "../validators/auth.validator.js";
import { resendOtpSchema } from "../validators/resendOtp.validator.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { env } from "../config/env.js";

const REFRESH_COOKIE = "kanhaiya_refresh_token";
const isProd = env.NODE_ENV === "production";
const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: (isProd ? "none" : "strict") as "none" | "strict",
  path: "/api/v1/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function buildGoogleCallbackUrl(req: Request): string | undefined {
  const host = req.get("host");
  if (!host) return undefined;
  const protoHeader = req.headers["x-forwarded-proto"];
  const rawProto = Array.isArray(protoHeader) ? protoHeader[0] : protoHeader;
  const protocol = rawProto ? rawProto.split(",")[0].trim() : req.protocol;
  const basePath = req.baseUrl || `/api/${env.API_VERSION}/auth`;
  return `${protocol}://${host}${basePath}/google/callback`;
}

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
    res.clearCookie(REFRESH_COOKIE, {
      path: "/api/v1/auth",
      httpOnly: true,
      secure: isProd,
      sameSite: (isProd ? "none" : "strict") as "none" | "strict",
    });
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

  async googleAuth(req: Request, res: Response) {
    const mode = req.query.mode === "register" ? "register" : "login";
    let candidateOrigin =
      typeof req.query.origin === "string" ? req.query.origin : req.get("origin");
    if (!candidateOrigin) {
      const referer = req.get("referer");
      if (referer) {
        try {
          candidateOrigin = new URL(referer).origin;
        } catch {
          candidateOrigin = undefined;
        }
      }
    }
    const url = authService.getGoogleAuthUrl(mode, candidateOrigin, buildGoogleCallbackUrl(req));
    res.redirect(url);
  },

  async googleCallback(req: Request, res: Response) {
    const redirectUrl = await authService.handleGoogleCallback({
      code: typeof req.query.code === "string" ? req.query.code : undefined,
      state: typeof req.query.state === "string" ? req.query.state : undefined,
      error: typeof req.query.error === "string" ? req.query.error : undefined,
      requestCallbackUrl: buildGoogleCallbackUrl(req),
    });
    res.redirect(redirectUrl);
  },

  async googleProfile(req: Request, res: Response) {
    const token = typeof req.query.token === "string" ? req.query.token : "";
    const profile = authService.getGoogleRegisterProfile(token);
    sendSuccess(res, profile, "Google profile loaded");
  },

  async googleExchange(req: Request, res: Response) {
    const { code } = googleExchangeSchema.parse(req.body);
    const { accessToken, refreshToken, user } = await authService.exchangeGoogleLoginCode(code, {
      userAgent: req.headers["user-agent"],
      ipAddress: req.ip,
    });

    res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions);
    sendSuccess(res, { accessToken, user }, "Google login successful");
  },

  async googleRegister(req: Request, res: Response) {
    const input = googleRegisterSchema.parse(req.body);
    const { accessToken, refreshToken, user } = await authService.registerWithGoogle(input, req.file, {
      userAgent: req.headers["user-agent"],
      ipAddress: req.ip,
    });

    res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions);
    sendSuccess(res, { accessToken, user }, "Registered with Google successfully", 201);
  },
};

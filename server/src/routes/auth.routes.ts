import { Router } from "express";
import rateLimit from "express-rate-limit";
import { authController } from "../controllers/auth.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAuth } from "../middlewares/requireAuth.js";
import { uploadImage } from "../config/upload.js";

export const authRouter = Router();

// Stricter limiter on auth endpoints specifically — brute-force protection
// on top of the app-wide limiter in app.ts.
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });

authRouter.post("/register", authLimiter, uploadImage.single("photo"), asyncHandler(authController.register));
authRouter.post("/verify-otp", authLimiter, asyncHandler(authController.verifyOtp));
authRouter.post("/resend-otp", authLimiter, asyncHandler(authController.resendOtp));
authRouter.post("/forgot-password", authLimiter, asyncHandler(authController.forgotPassword));
authRouter.post("/reset-password", authLimiter, asyncHandler(authController.resetPassword));
authRouter.post("/change-password", requireAuth, asyncHandler(authController.changePassword));
authRouter.post("/login", authLimiter, asyncHandler(authController.login));
authRouter.get("/google", asyncHandler(authController.googleAuth));
authRouter.get("/google/callback", asyncHandler(authController.googleCallback));
authRouter.get("/google/profile", asyncHandler(authController.googleProfile));
authRouter.post("/google/exchange", authLimiter, asyncHandler(authController.googleExchange));
authRouter.post("/google/register", authLimiter, uploadImage.single("photo"), asyncHandler(authController.googleRegister));
authRouter.post("/refresh", asyncHandler(authController.refresh));
authRouter.post("/logout", asyncHandler(authController.logout));
authRouter.get("/me", requireAuth, asyncHandler(authController.me));

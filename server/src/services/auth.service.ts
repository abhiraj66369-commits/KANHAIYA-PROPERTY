import bcrypt from "bcryptjs";
import { AppError } from "../middlewares/errorHandler.js";
import { userRepository, sessionRepository, otpRepository } from "../repositories/auth.repository.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  signOAuthToken,
  verifyOAuthToken,
  type OAuthTokenBase,
} from "../utils/jwt.js";
import { generateOtpCode, otpExpiryDate } from "../utils/otp.js";
import { sendOtpEmail } from "../utils/email.js";
import { uploadBufferToCloudinary } from "./document.service.js";
import { MAX_IMAGE_BYTES } from "../config/upload.js";
import { env } from "../config/env.js";
import { isAllowedOrigin } from "../config/cors.js";
import type { GoogleRegisterInput, LoginInput, RegisterInput } from "../validators/auth.validator.js";
import { prisma } from "../config/prisma.js";

interface GoogleStatePayload extends OAuthTokenBase {
  purpose: "google_state";
  mode: "login" | "register";
  returnOrigin?: string;
  callbackUrl?: string;
}

interface GoogleLoginCodePayload extends OAuthTokenBase {
  purpose: "google_login";
  userId: string;
}

interface GoogleRegisterTokenPayload extends OAuthTokenBase {
  purpose: "google_register";
  googleId: string;
  email: string;
  fullName: string;
  picture?: string;
}

function toPermissionCodes(role: { permissions: { code: string }[] }) {
  return role.permissions.map((p) => p.code);
}

async function issueTokens(userId: string, roleName: string, permissions: string[], meta: { userAgent?: string; ipAddress?: string }) {
  const accessToken = signAccessToken({ userId, roleName, permissions });
  const sessionId = crypto.randomUUID();
  const refreshToken = signRefreshToken({ userId, sessionId });

  await sessionRepository.create({
    userId,
    refreshToken,
    userAgent: meta.userAgent,
    ipAddress: meta.ipAddress,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return { accessToken, refreshToken };
}

async function createLoginSession(
  user: {
    id: string;
    fullName: string;
    email: string;
    role: { name: string; permissions: { code: string }[] };
  },
  auditPrefix: string,
  meta: { userAgent?: string; ipAddress?: string }
) {
  const permissions = toPermissionCodes(user.role);
  const tokens = await issueTokens(user.id, user.role.name, permissions, meta);

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: `${auditPrefix}: ${user.email}`,
      entityType: "User",
      entityId: user.id,
      ipAddress: meta.ipAddress,
      requestId: crypto.randomUUID(),
    },
  });

  return {
    ...tokens,
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role.name,
      permissions,
    },
  };
}

function isLocalhostUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1" || parsed.hostname === "::1";
  } catch {
    return false;
  }
}

function resolveGoogleCallbackUrl(requestCallbackUrl?: string): string {
  const configured = env.GOOGLE_CALLBACK_URL?.trim().replace(/\/+$/, "");
  if (
    configured &&
    !(env.NODE_ENV === "production" && isLocalhostUrl(configured) && requestCallbackUrl && !isLocalhostUrl(requestCallbackUrl))
  ) {
    return configured;
  }
  if (requestCallbackUrl) {
    return requestCallbackUrl.trim().replace(/\/+$/, "");
  }
  return configured ?? "";
}

function ensureGoogleOAuthConfig(requestCallbackUrl?: string) {
  const callbackUrl = resolveGoogleCallbackUrl(requestCallbackUrl);
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !callbackUrl) {
    throw new AppError("Google sign-in is not configured on the server.", 503);
  }
  return {
    clientId: env.GOOGLE_CLIENT_ID,
    clientSecret: env.GOOGLE_CLIENT_SECRET,
    callbackUrl,
  };
}

export const authService = {
  async register(input: RegisterInput, photo?: Express.Multer.File) {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) {
      if (existing.isEmailVerified) {
        throw new AppError("An account with this email already exists. Please log in.", 409);
      }
      // Unverified leftover from an abandoned registration attempt — clear
      // it out so this email can be used again, per the spec's re-registration rule.
      await userRepository.deleteIfUnverified(input.email);
    }

    if (photo && photo.size > MAX_IMAGE_BYTES) {
      throw new AppError(`Profile photo must be under ${MAX_IMAGE_BYTES / 1024}KB.`, 422);
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const roleId = await userRepository.getDefaultUserRoleId();
    const user = await userRepository.create({
      fullName: input.fullName,
      fatherName: input.fatherName,
      email: input.email,
      phone: input.phone,
      passwordHash,
      village: input.village,
      policeStation: input.policeStation,
      postOffice: input.postOffice,
      district: input.district,
      state: input.state,
      pincode: input.pincode,
      roleId,
    });

    if (photo) {
      const { secureUrl } = await uploadBufferToCloudinary(photo.buffer, "avatars", photo.originalname, "image");
      await userRepository.updateProfile(user.id, { profilePhotoUrl: secureUrl });
    }

    const code = generateOtpCode();
    await otpRepository.create({
      userId: user.id,
      code,
      purpose: "EMAIL_VERIFY",
      expiresAt: otpExpiryDate(),
    });

    await sendOtpEmail(user.email, code, "verify your account");

    return { userId: user.id, email: user.email };
  },

  async verifyOtp(userId: string, code: string, purpose: string) {
    const otp = await otpRepository.findActive(userId, purpose, code);
    if (!otp) throw new AppError("Invalid or expired OTP", 400);

    await otpRepository.consume(otp.id);
    if (purpose === "EMAIL_VERIFY") {
      await userRepository.markEmailVerified(userId);
    }
    return { verified: true };
  },

  /** Recovery path: if the client lost its post-register navigation state
   *  (closed the tab, refreshed, etc.), this looks the user up by email
   *  instead of requiring the userId, and issues a fresh OTP. */
  async resendOtp(email: string, purpose: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) throw new AppError("No account found with this email", 404);
    if (purpose === "EMAIL_VERIFY" && user.isEmailVerified) {
      throw new AppError("This email is already verified. Please log in.", 400);
    }

    const code = generateOtpCode();
    await otpRepository.create({
      userId: user.id,
      code,
      purpose,
      expiresAt: otpExpiryDate(),
    });

    await sendOtpEmail(user.email, code, "verify your account");

    return { userId: user.id, email: user.email };
  },

  async login(input: LoginInput, meta: { userAgent?: string; ipAddress?: string }) {
    const user = await userRepository.findByEmail(input.email);
    if (!user || !user.passwordHash) throw new AppError("Invalid email or password", 401);

    const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);
    if (!passwordMatches) throw new AppError("Invalid email or password", 401);

    if (!user.isEmailVerified) {
      throw new AppError("Please verify your email before logging in", 403);
    }
    if (!user.isActive) {
      throw new AppError("This account has been deactivated. Contact support.", 403);
    }

    return createLoginSession(user, "User login", meta);
  },

  getGoogleAuthUrl(mode: "login" | "register", requestedOrigin?: string, requestCallbackUrl?: string) {
    const { clientId, callbackUrl } = ensureGoogleOAuthConfig(requestCallbackUrl);
    let safeReturnOrigin: string | undefined;
    if (requestedOrigin && isAllowedOrigin(requestedOrigin)) {
      try {
        safeReturnOrigin = new URL(requestedOrigin).origin;
      } catch {
        safeReturnOrigin = undefined;
      }
    }

    const state = signOAuthToken<GoogleStatePayload>(
      { purpose: "google_state", mode, returnOrigin: safeReturnOrigin, callbackUrl },
      "10m"
    );

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: callbackUrl,
      response_type: "code",
      scope: "openid email profile",
      prompt: "select_account",
      state,
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  },

  async handleGoogleCallback(params: { code?: string; state?: string; error?: string; requestCallbackUrl?: string }) {
    let appUrl = env.APP_URL.replace(/\/+$/, "");

    let mode: "login" | "register" = "login";
    let stateCallbackUrl: string | undefined;
    try {
      if (!params.state) throw new Error("Missing OAuth state");
      const decodedState = verifyOAuthToken<GoogleStatePayload>(params.state, "google_state");
      mode = decodedState.mode;
      stateCallbackUrl = decodedState.callbackUrl;
      if (decodedState.returnOrigin && isAllowedOrigin(decodedState.returnOrigin)) {
        appUrl = decodedState.returnOrigin;
      }
    } catch {
      return `${appUrl}/login?error=${encodeURIComponent("Invalid or expired Google sign-in session. Please try again.")}`;
    }

    const fallbackPath = mode === "register" ? "register" : "login";
    if (params.error) {
      return `${appUrl}/${fallbackPath}?error=${encodeURIComponent("Google sign-in was cancelled.")}`;
    }
    if (!params.code) {
      return `${appUrl}/${fallbackPath}?error=${encodeURIComponent("Google did not return an authorization code.")}`;
    }

    try {
      const { clientId, clientSecret, callbackUrl } = ensureGoogleOAuthConfig(stateCallbackUrl ?? params.requestCallbackUrl);

      const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code: params.code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: callbackUrl,
          grant_type: "authorization_code",
        }),
      });

      if (!tokenResponse.ok) {
        const errorText = await tokenResponse.text().catch(() => "");
        console.error("[Google OAuth] Token exchange failed:", tokenResponse.status, { callbackUrl }, errorText);
        return `${appUrl}/${fallbackPath}?error=${encodeURIComponent("Failed to verify Google authorization. Please try again.")}`;
      }

      const tokenJson = (await tokenResponse.json()) as { access_token?: string };
      if (!tokenJson.access_token) {
        return `${appUrl}/${fallbackPath}?error=${encodeURIComponent("Google access token missing. Please try again.")}`;
      }

      const userInfoResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      });
      if (!userInfoResponse.ok) {
        return `${appUrl}/${fallbackPath}?error=${encodeURIComponent("Could not fetch your Google profile. Please try again.")}`;
      }

      const profile = (await userInfoResponse.json()) as {
        sub?: string;
        email?: string;
        email_verified?: boolean;
        name?: string;
        picture?: string;
      };

      if (!profile.sub || !profile.email || !profile.email_verified) {
        return `${appUrl}/${fallbackPath}?error=${encodeURIComponent("Your Google account must have a verified email address.")}`;
      }

      const email = profile.email.toLowerCase();
      const existing =
        (await userRepository.findByGoogleId(profile.sub)) ??
        (await userRepository.findByEmail(email));

      if (existing && existing.isEmailVerified) {
        if (!existing.isActive) {
          return `${appUrl}/login?error=${encodeURIComponent("This account has been deactivated. Contact support.")}`;
        }
        if (!existing.googleId) {
          await userRepository.linkGoogleId(existing.id, profile.sub);
        }

        const loginCode = signOAuthToken<GoogleLoginCodePayload>(
          { purpose: "google_login", userId: existing.id },
          "2m"
        );
        return `${appUrl}/oauth/callback?code=${encodeURIComponent(loginCode)}`;
      }

      const googleToken = signOAuthToken<GoogleRegisterTokenPayload>(
        {
          purpose: "google_register",
          googleId: profile.sub,
          email,
          fullName: profile.name?.trim() || email.split("@")[0],
          picture: profile.picture,
        },
        "30m"
      );

      const fromParam = mode === "login" ? "&from=login" : "";
      return `${appUrl}/register?googleToken=${encodeURIComponent(googleToken)}${fromParam}`;
    } catch {
      return `${appUrl}/${fallbackPath}?error=${encodeURIComponent("Google authentication failed. Please try again.")}`;
    }
  },

  getGoogleRegisterProfile(token: string) {
    try {
      const payload = verifyOAuthToken<GoogleRegisterTokenPayload>(token, "google_register");
      return {
        email: payload.email,
        fullName: payload.fullName,
        picture: payload.picture ?? null,
      };
    } catch {
      throw new AppError("Google registration session expired. Please continue with Google again.", 400);
    }
  },

  async exchangeGoogleLoginCode(code: string, meta: { userAgent?: string; ipAddress?: string }) {
    let payload: GoogleLoginCodePayload;
    try {
      payload = verifyOAuthToken<GoogleLoginCodePayload>(code, "google_login");
    } catch {
      throw new AppError("Google sign-in session expired. Please try again.", 401);
    }

    const user = await userRepository.findById(payload.userId);
    if (!user || !user.isEmailVerified) {
      throw new AppError("Account not found. Please register first.", 404);
    }
    if (!user.isActive) {
      throw new AppError("This account has been deactivated. Contact support.", 403);
    }

    return createLoginSession(user, "User Google login", meta);
  },

  async registerWithGoogle(
    input: GoogleRegisterInput,
    photo: Express.Multer.File | undefined,
    meta: { userAgent?: string; ipAddress?: string }
  ) {
    let googleData: GoogleRegisterTokenPayload;
    try {
      googleData = verifyOAuthToken<GoogleRegisterTokenPayload>(input.googleToken, "google_register");
    } catch {
      throw new AppError("Google registration session expired. Please continue with Google again.", 400);
    }

    const existingByGoogle = await userRepository.findByGoogleId(googleData.googleId);
    if (existingByGoogle && existingByGoogle.isEmailVerified) {
      throw new AppError("An account with this Google profile already exists. Please log in.", 409);
    }

    const existingByEmail = await userRepository.findByEmail(googleData.email);
    if (existingByEmail) {
      if (existingByEmail.isEmailVerified) {
        throw new AppError("An account with this email already exists. Please log in.", 409);
      }
      await userRepository.deleteIfUnverified(googleData.email);
    }

    const existingByPhone = await userRepository.findByPhone(input.phone);
    if (existingByPhone) {
      if (existingByPhone.isEmailVerified) {
        throw new AppError("An account with this mobile number already exists.", 409);
      }
      await userRepository.deleteIfUnverified(existingByPhone.email);
    }

    if (photo && photo.size > MAX_IMAGE_BYTES) {
      throw new AppError(`Profile photo must be under ${MAX_IMAGE_BYTES / 1024}KB.`, 422);
    }

    const roleId = await userRepository.getDefaultUserRoleId();
    const user = await userRepository.create({
      fullName: input.fullName,
      fatherName: input.fatherName,
      email: googleData.email,
      phone: input.phone,
      passwordHash: null,
      googleId: googleData.googleId,
      isEmailVerified: true,
      profilePhotoUrl: googleData.picture,
      village: input.village,
      policeStation: input.policeStation,
      postOffice: input.postOffice,
      district: input.district,
      state: input.state,
      pincode: input.pincode,
      roleId,
    });

    if (photo) {
      const { secureUrl } = await uploadBufferToCloudinary(photo.buffer, "avatars", photo.originalname, "image");
      await userRepository.updateProfile(user.id, { profilePhotoUrl: secureUrl });
    }

    return createLoginSession(user, "User Google registration", meta);
  },

  async refresh(refreshToken: string) {
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError("Invalid or expired refresh token", 401);
    }

    const session = await sessionRepository.findByRefreshToken(refreshToken);
    if (!session) throw new AppError("Session not found. Please log in again.", 401);

    const user = await userRepository.findById(payload.userId);
    if (!user) throw new AppError("User not found", 401);

    await sessionRepository.deleteByRefreshToken(refreshToken); // rotate
    const permissions = toPermissionCodes(user.role);
    return issueTokens(user.id, user.role.name, permissions, {
      userAgent: session.userAgent ?? undefined,
      ipAddress: session.ipAddress ?? undefined,
    });
  },

  async logout(refreshToken: string) {
    await sessionRepository.deleteByRefreshToken(refreshToken);
    return { loggedOut: true };
  },

  /** Used by GET /auth/me — returns the same shape as login()'s `user` field.
   *  req.user (from the JWT payload) only has {userId, roleName, permissions},
   *  which is NOT what the client's AuthUser type expects. */
  async getCurrentUser(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError("User not found", 404);

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role.name,
      permissions: toPermissionCodes(user.role),
    };
  },

  async forgotPassword(email: string) {
    const user = await userRepository.findByEmail(email);
    // Don't reveal whether the email exists — always respond the same way,
    // but only actually send an OTP if there's a real account to reset.
    if (!user) return { requested: true };

    const code = generateOtpCode();
    await otpRepository.create({
      userId: user.id,
      code,
      purpose: "PASSWORD_RESET",
      expiresAt: otpExpiryDate(),
    });
    await sendOtpEmail(user.email, code, "reset your password");

    return { requested: true };
  },

  async resetPassword(email: string, code: string, newPassword: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) throw new AppError("Invalid or expired code", 400);

    const otp = await otpRepository.findActive(user.id, "PASSWORD_RESET", code);
    if (!otp) throw new AppError("Invalid or expired code", 400);

    await otpRepository.consume(otp.id);
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await userRepository.updatePassword(user.id, passwordHash);
    await sessionRepository.deleteAllForUser(user.id); // force re-login everywhere after a reset

    return { reset: true };
  },

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await userRepository.findById(userId);
    if (!user || !user.passwordHash) throw new AppError("Account not found", 404);

    const matches = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!matches) throw new AppError("Current password is incorrect", 401);

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await userRepository.updatePassword(userId, passwordHash);

    return { changed: true };
  },
};

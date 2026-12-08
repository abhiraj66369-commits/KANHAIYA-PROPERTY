import bcrypt from "bcryptjs";
import { AppError } from "../middlewares/errorHandler.js";
import { userRepository, sessionRepository, otpRepository } from "../repositories/auth.repository.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt.js";
import { generateOtpCode, otpExpiryDate } from "../utils/otp.js";
import { sendOtpEmail } from "../utils/email.js";
import { uploadBufferToCloudinary } from "./document.service.js";
import { MAX_IMAGE_BYTES } from "../config/upload.js";
import type { LoginInput, RegisterInput } from "../validators/auth.validator.js";
import { prisma } from "../config/prisma.js";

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

    const permissions = toPermissionCodes(user.role);
    const tokens = await issueTokens(user.id, user.role.name, permissions, meta);

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: `User login: ${user.email}`,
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

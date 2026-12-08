import { prisma } from "../config/prisma.js";

export const userRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      include: { role: { include: { permissions: true } } },
    });
  },

  findByGoogleId(googleId: string) {
    return prisma.user.findUnique({
      where: { googleId },
      include: { role: { include: { permissions: true } } },
    });
  },

  findByPhone(phone: string) {
    return prisma.user.findUnique({
      where: { phone },
    });
  },

  findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: { role: { include: { permissions: true } } },
    });
  },

  create(data: {
    fullName: string;
    fatherName: string;
    email: string;
    phone: string;
    passwordHash: string | null;
    googleId?: string;
    isEmailVerified?: boolean;
    profilePhotoUrl?: string;
    village: string;
    policeStation: string;
    postOffice: string;
    district: string;
    state: string;
    pincode: string;
    roleId: string;
  }) {
    return prisma.user.create({
      data,
      include: { role: { include: { permissions: true } } },
    });
  },

  linkGoogleId(userId: string, googleId: string) {
    return prisma.user.update({ where: { id: userId }, data: { googleId } });
  },

  markEmailVerified(userId: string) {
    return prisma.user.update({ where: { id: userId }, data: { isEmailVerified: true } });
  },

  updatePassword(userId: string, passwordHash: string) {
    return prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  },

  updateProfile(
    userId: string,
    data: Partial<{
      fullName: string;
      fatherName: string;
      phone: string;
      village: string;
      policeStation: string;
      postOffice: string;
      district: string;
      state: string;
      pincode: string;
      address: string;
      profilePhotoUrl: string;
    }>
  ) {
    return prisma.user.update({ where: { id: userId }, data });
  },

  /** Re-registration flow: if a PREVIOUSLY-UNVERIFIED account with this email
   *  exists, delete it (and its sessions/OTPs via cascading manual cleanup)
   *  so the person can register fresh. Verified accounts are never touched. */
  async deleteIfUnverified(email: string): Promise<boolean> {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (!existing || existing.isEmailVerified) return false;

    await prisma.otp.deleteMany({ where: { userId: existing.id } });
    await prisma.session.deleteMany({ where: { userId: existing.id } });
    await prisma.user.delete({ where: { id: existing.id } });
    return true;
  },

  async getDefaultUserRoleId(): Promise<string> {
    const role = await prisma.role.findUniqueOrThrow({ where: { name: "USER" } });
    return role.id;
  },
};

export const sessionRepository = {
  create(data: { userId: string; refreshToken: string; userAgent?: string; ipAddress?: string; expiresAt: Date }) {
    return prisma.session.create({ data });
  },

  findByRefreshToken(refreshToken: string) {
    return prisma.session.findUnique({ where: { refreshToken } });
  },

  deleteByRefreshToken(refreshToken: string) {
    return prisma.session.deleteMany({ where: { refreshToken } });
  },

  deleteAllForUser(userId: string) {
    return prisma.session.deleteMany({ where: { userId } });
  },
};

export const otpRepository = {
  create(data: { userId: string; code: string; purpose: string; expiresAt: Date }) {
    return prisma.otp.create({ data });
  },

  findActive(userId: string, purpose: string, code: string) {
    return prisma.otp.findFirst({
      where: { userId, purpose, code, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    });
  },

  consume(id: string) {
    return prisma.otp.update({ where: { id }, data: { consumedAt: new Date() } });
  },
};

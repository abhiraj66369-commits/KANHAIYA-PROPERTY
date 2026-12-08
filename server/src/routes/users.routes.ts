import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { requireAuth } from "../middlewares/requireAuth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { AppError } from "../middlewares/errorHandler.js";
import { uploadImage } from "../config/upload.js";
import { uploadBufferToCloudinary } from "../services/document.service.js";

export const userRouter = Router();
userRouter.use(requireAuth);

const PROFILE_SELECT = {
  id: true,
  fullName: true,
  fatherName: true,
  email: true,
  phone: true,
  profilePhotoUrl: true,
  village: true,
  policeStation: true,
  postOffice: true,
  district: true,
  state: true,
  pincode: true,
  address: true,
  aadhaarNumber: true,
  panNumber: true,
  createdAt: true,
} as const;

userRouter.get(
  "/me",
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.user!.userId }, select: PROFILE_SELECT });
    if (!user) throw new AppError("User not found", 404);
    sendSuccess(res, user, "Profile fetched");
  })
);

const updateProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  fatherName: z.string().min(2).optional(),
  phone: z.string().regex(/^[6-9]\d{9}$/).optional(),
  village: z.string().min(2).optional(),
  policeStation: z.string().min(2).optional(),
  postOffice: z.string().min(2).optional(),
  district: z.string().min(2).optional(),
  state: z.string().min(2).optional(),
  pincode: z.string().regex(/^\d{6}$/).optional(),
  address: z.string().optional(),
});

userRouter.patch(
  "/me",
  asyncHandler(async (req, res) => {
    const input = updateProfileSchema.parse(req.body);
    const user = await prisma.user.update({
      where: { id: req.user!.userId },
      data: input,
      select: PROFILE_SELECT,
    });
    sendSuccess(res, user, "Profile updated");
  })
);

userRouter.post(
  "/me/photo",
  uploadImage.single("photo"),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new AppError("No image uploaded", 422);

    const { secureUrl } = await uploadBufferToCloudinary(req.file.buffer, "avatars", req.file.originalname, "image");
    const user = await prisma.user.update({
      where: { id: req.user!.userId },
      data: { profilePhotoUrl: secureUrl },
      select: PROFILE_SELECT,
    });
    sendSuccess(res, user, "Profile photo updated");
  })
);

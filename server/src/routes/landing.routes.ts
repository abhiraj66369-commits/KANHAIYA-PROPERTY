import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { attachUserIfPresent, requireAuth } from "../middlewares/requireAuth.js";
import { requirePermission } from "../middlewares/rbac.js";
import { AppError } from "../middlewares/errorHandler.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const landingRouter = Router();

const enquiryRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many enquiries sent from this IP. Please wait 15 minutes and try again.",
  },
});

function sanitizePlainText(val: string): string {
  return val.replace(/<[^>]*>/g, "").replace(/\0/g, "").trim();
}

const createEnquirySchema = z.object({
  _hp: z.string().optional(), // honeypot spam field
  enquiryType: z
    .enum([
      "GENERAL_CONSULTATION",
      "BUY_SELL_RENT",
      "CONSTRUCTION",
      "SURVEY_AMIN",
      "DOCUMENTATION",
      "DISTRICT_ENQUIRY",
    ])
    .default("GENERAL_CONSULTATION"),
  fullName: z.string().trim().min(2, "Please enter your full name").max(120),
  mobile: z
    .string()
    .trim()
    .transform((s) => s.replace(/[\s-]/g, "").replace(/^(\+91|91)/, ""))
    .refine((v) => /^[6-9]\d{9}$/.test(v), "Enter a valid 10-digit Indian mobile number"),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  district: z.string().trim().min(2, "Please select a district").max(80),
  locality: z.string().trim().max(160).optional(),
  propertyCategory: z.string().trim().max(80).optional(),
  propertyType: z.string().trim().max(80).optional(),
  budgetRange: z.string().trim().max(80).optional(),
  plotAreaSqFt: z.coerce.number().positive().max(10_000_000).optional(),
  builtUpAreaSqFt: z.coerce.number().positive().max(10_000_000).optional(),
  floors: z.coerce.number().int().min(1).max(30).optional(),
  qualityPreference: z.string().trim().max(80).optional(),
  serviceCategory: z.string().trim().max(120).optional(),
  preferredContact: z.enum(["Call", "WhatsApp", "Email"]).default("Call"),
  requirementText: z
    .string()
    .trim()
    .min(8, "Please describe your property requirement briefly (min 8 characters)")
    .max(2000),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: "Please accept the contact consent checkbox." }),
  }),
});

// ---------------------------------------------------------------------------
// PUBLIC LANDING OVERVIEW & ENQUIRY ENDPOINTS
// ---------------------------------------------------------------------------

landingRouter.get(
  "/overview",
  asyncHandler(async (_req, res) => {
    const [services, notices, faqs, testimonials, districts, latestPosts, videos] =
      await Promise.all([
        prisma.serviceOffering.findMany({
          where: { isActive: true },
          orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
        }),
        prisma.portalNotice.findMany({
          where: { isActive: true },
          orderBy: [{ displayOrder: "asc" }, { publishedDate: "desc" }],
        }),
        prisma.portalFaq.findMany({
          where: { isActive: true },
          orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
        }),
        prisma.clientTestimonial.findMany({
          where: { isApproved: true, isVerified: true },
          orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
        }),
        prisma.districtCoverage.findMany({
          orderBy: [{ isHeadOffice: "desc" }, { districtName: "asc" }],
        }),
        prisma.blogPost.findMany({
          where: { deletedAt: null, status: "PUBLISHED", publishedAt: { not: null } },
          orderBy: [{ displayOrder: "asc" }, { publishedAt: "desc" }],
          take: 6,
          select: {
            id: true,
            title: true,
            titleHi: true,
            slug: true,
            excerpt: true,
            excerptHi: true,
            category: true,
            coverImageUrl: true,
            coverAlt: true,
            readingTimeEn: true,
            views: true,
            publishedAt: true,
          },
        }),
        prisma.videoResource.findMany({
          where: { isActive: true },
          orderBy: [{ isFeatured: "desc" }, { displayOrder: "asc" }],
        }),
      ]);

    sendSuccess(
      res,
      {
        services,
        notices,
        faqs,
        testimonials,
        districts,
        latestPosts,
        videos,
      },
      "Landing overview fetched",
    );
  }),
);

landingRouter.post(
  "/enquiries",
  attachUserIfPresent,
  enquiryRateLimiter,
  asyncHandler(async (req, res) => {
    const input = createEnquirySchema.parse(req.body);
    if (input._hp && input._hp.trim().length > 0) {
      // Quietly accept honeypot bots without writing to database
      return sendSuccess(res, { id: "accepted" }, "Enquiry received", 201);
    }

    let resolvedUserId = req.user?.userId ?? null;
    if (!resolvedUserId && (input.email || input.mobile)) {
      const matchedUser = await prisma.user.findFirst({
        where: {
          OR: [
            ...(input.email ? [{ email: input.email }] : []),
            ...(input.mobile ? [{ phone: input.mobile }] : []),
          ],
        },
        select: { id: true },
      });
      if (matchedUser) resolvedUserId = matchedUser.id;
    }

    const enquiry = await prisma.propertyEnquiry.create({
      data: {
        userId: resolvedUserId,
        enquiryType: input.enquiryType,
        fullName: sanitizePlainText(input.fullName),
        mobile: input.mobile,
        email: input.email ? sanitizePlainText(input.email) : null,
        district: sanitizePlainText(input.district),
        locality: input.locality ? sanitizePlainText(input.locality) : null,
        propertyCategory: input.propertyCategory
          ? sanitizePlainText(input.propertyCategory)
          : null,
        propertyType: input.propertyType ? sanitizePlainText(input.propertyType) : null,
        budgetRange: input.budgetRange ? sanitizePlainText(input.budgetRange) : null,
        plotAreaSqFt: input.plotAreaSqFt ?? null,
        builtUpAreaSqFt: input.builtUpAreaSqFt ?? null,
        floors: input.floors ?? null,
        qualityPreference: input.qualityPreference
          ? sanitizePlainText(input.qualityPreference)
          : null,
        serviceCategory: input.serviceCategory
          ? sanitizePlainText(input.serviceCategory)
          : null,
        preferredContact: input.preferredContact,
        requirementText: sanitizePlainText(input.requirementText),
        consentAccepted: input.consentAccepted,
        ipAddress: req.ip ?? null,
      },
      select: {
        id: true,
        enquiryType: true,
        status: true,
        district: true,
        serviceCategory: true,
        createdAt: true,
      },
    });

    if (resolvedUserId) {
      await prisma.activityLog.create({
        data: {
          userId: resolvedUserId,
          module: "PROPERTY_ENQUIRY",
          action: `Submitted ${input.serviceCategory || input.enquiryType} request (${input.district})`,
          ipAddress: req.ip ?? null,
          requestId: String(req.headers["x-request-id"] || enquiry.id),
        },
      });
    }

    sendSuccess(
      res,
      enquiry,
      "Thank you. Your property enquiry has been recorded and our team will reach out via your preferred contact method.",
      201,
    );
  }),
);

// Authenticated Client: Get complete personal service enquiry & activity history
landingRouter.get(
  "/enquiries/mine",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { id: true, email: true, phone: true },
    });
    if (!user) throw new AppError("User not found", 404);

    const normalizedPhone = user.phone
      ? user.phone.replace(/[\s-]/g, "").replace(/^(\+91|91)/, "")
      : null;

    const enquiries = await prisma.propertyEnquiry.findMany({
      where: {
        OR: [
          { userId: user.id },
          ...(user.email ? [{ email: { equals: user.email, mode: "insensitive" as const } }] : []),
          ...(normalizedPhone ? [{ mobile: normalizedPhone }] : []),
        ],
      },
      orderBy: { createdAt: "desc" },
    });

    sendSuccess(res, enquiries, "Your service enquiry history fetched");
  }),
);

// ---------------------------------------------------------------------------
// ADMIN LANDING CMS & ENQUIRY MANAGEMENT
// ---------------------------------------------------------------------------

landingRouter.get(
  "/admin/overview",
  requireAuth,
  requirePermission("property:view"),
  asyncHandler(async (_req, res) => {
    const [services, notices, faqs, testimonials, districts, enquiries] =
      await Promise.all([
        prisma.serviceOffering.findMany({ orderBy: [{ displayOrder: "asc" }] }),
        prisma.portalNotice.findMany({ orderBy: [{ displayOrder: "asc" }, { publishedDate: "desc" }] }),
        prisma.portalFaq.findMany({ orderBy: [{ displayOrder: "asc" }] }),
        prisma.clientTestimonial.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }] }),
        prisma.districtCoverage.findMany({ orderBy: [{ isHeadOffice: "desc" }, { districtName: "asc" }] }),
        prisma.propertyEnquiry.findMany({ orderBy: { createdAt: "desc" }, take: 200 }),
      ]);

    sendSuccess(
      res,
      { services, notices, faqs, testimonials, districts, enquiries },
      "Admin landing CMS data fetched",
    );
  }),
);

landingRouter.get(
  "/admin/enquiries",
  requireAuth,
  requirePermission("property:view"),
  asyncHandler(async (req, res) => {
    const status = typeof req.query.status === "string" ? req.query.status : undefined;
    const district =
      typeof req.query.district === "string" ? req.query.district.trim() : undefined;
    const enquiryType =
      typeof req.query.enquiryType === "string" ? req.query.enquiryType : undefined;
    const search = typeof req.query.search === "string" ? req.query.search.trim() : undefined;

    const enquiries = await prisma.propertyEnquiry.findMany({
      where: {
        ...(status && status !== "ALL" ? { status: status as never } : {}),
        ...(enquiryType && enquiryType !== "ALL"
          ? { enquiryType: enquiryType as never }
          : {}),
        ...(district && district !== "ALL"
          ? { district: { equals: district, mode: "insensitive" } }
          : {}),
        ...(search
          ? {
              OR: [
                { fullName: { contains: search, mode: "insensitive" } },
                { mobile: { contains: search } },
                { district: { contains: search, mode: "insensitive" } },
                { requirementText: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
    });

    sendSuccess(res, enquiries, "Property enquiries fetched");
  }),
);

const updateEnquirySchema = z.object({
  status: z
    .enum(["NEW", "CONTACTED", "UNDER_REVIEW", "IN_PROGRESS", "COMPLETED", "CLOSED"])
    .optional(),
  adminNotes: z.string().trim().max(1500).optional(),
});

landingRouter.patch(
  "/admin/enquiries/:id",
  requireAuth,
  requirePermission("application:manage"),
  asyncHandler(async (req, res) => {
    const input = updateEnquirySchema.parse(req.body);
    const existing = await prisma.propertyEnquiry.findUnique({
      where: { id: req.params.id },
    });
    if (!existing) throw new AppError("Enquiry not found", 404);

    const updated = await prisma.propertyEnquiry.update({
      where: { id: existing.id },
      data: {
        ...(input.status ? { status: input.status } : {}),
        ...(input.adminNotes !== undefined
          ? { adminNotes: sanitizePlainText(input.adminNotes) }
          : {}),
      },
    });

    // Notify client if enquiry is linked to a user (or matches email/phone)
    let targetUserId = existing.userId;
    if (!targetUserId && (existing.email || existing.mobile)) {
      const matched = await prisma.user.findFirst({
        where: {
          OR: [
            ...(existing.email ? [{ email: existing.email }] : []),
            ...(existing.mobile ? [{ phone: existing.mobile }] : []),
          ],
        },
        select: { id: true },
      });
      if (matched) targetUserId = matched.id;
    }

    if (targetUserId) {
      await prisma.notification.create({
        data: {
          userId: targetUserId,
          channel: "IN_APP",
          title: `Service Enquiry Update: ${updated.status.replace(/_/g, " ")}`,
          message: updated.adminNotes
            ? `${updated.serviceCategory || updated.enquiryType} (${updated.district}): ${updated.adminNotes}`
            : `Your ${updated.serviceCategory || updated.enquiryType} enquiry status changed to ${updated.status.replace(/_/g, " ")}.`,
        },
      });
    }

    await prisma.auditLog.create({
      data: {
        userId: req.user!.userId,
        action: `Enquiry (${updated.district} · ${updated.fullName}) updated to ${updated.status}`,
        entityType: "PropertyEnquiry",
        entityId: updated.id,
        requestId: String(req.headers["x-request-id"] || updated.id),
      },
    });

    sendSuccess(res, updated, "Enquiry updated");
  }),
);

const serviceSchema = z.object({
  slug: z.string().trim().min(2),
  category: z.string().trim().min(2),
  title: z.string().trim().min(3),
  shortDesc: z.string().trim().min(5),
  features: z.array(z.string().trim()).default([]),
  ctaLabel: z.string().trim().min(2),
  ctaRoute: z.string().trim().min(1),
  imageUrl: z.string().trim().min(1),
  availability: z
    .enum(["AVAILABLE", "ENQUIRY_BASED", "PARTNER_ASSISTED", "COMING_SOON"])
    .default("AVAILABLE"),
  isFeaturedOnHome: z.boolean().default(true),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

landingRouter.post(
  "/admin/services",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    const input = serviceSchema.parse(req.body);
    const created = await prisma.serviceOffering.create({ data: input });
    sendSuccess(res, created, "Service offering created", 201);
  }),
);

landingRouter.patch(
  "/admin/services/:id",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    const input = serviceSchema.partial().parse(req.body);
    const updated = await prisma.serviceOffering.update({
      where: { id: req.params.id },
      data: input,
    });
    sendSuccess(res, updated, "Service offering updated");
  }),
);

landingRouter.delete(
  "/admin/services/:id",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    await prisma.serviceOffering.delete({ where: { id: req.params.id } });
    sendSuccess(res, null, "Service offering removed");
  }),
);

const noticeSchema = z.object({
  title: z.string().trim().min(4),
  category: z.string().trim().min(2),
  summary: z.string().trim().min(6),
  sourceName: z.string().trim().optional(),
  sourceUrl: z.string().trim().optional(),
  isExternal: z.boolean().default(false),
  publishedDate: z.string().optional(),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

landingRouter.post(
  "/admin/notices",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    const input = noticeSchema.parse(req.body);
    const created = await prisma.portalNotice.create({
      data: {
        ...input,
        publishedDate: input.publishedDate ? new Date(input.publishedDate) : new Date(),
      },
    });
    sendSuccess(res, created, "Notice created", 201);
  }),
);

landingRouter.patch(
  "/admin/notices/:id",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    const input = noticeSchema.partial().parse(req.body);
    const updated = await prisma.portalNotice.update({
      where: { id: req.params.id },
      data: {
        ...input,
        ...(input.publishedDate ? { publishedDate: new Date(input.publishedDate) } : {}),
      },
    });
    sendSuccess(res, updated, "Notice updated");
  }),
);

landingRouter.delete(
  "/admin/notices/:id",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    await prisma.portalNotice.delete({ where: { id: req.params.id } });
    sendSuccess(res, null, "Notice deleted");
  }),
);

const faqSchema = z.object({
  question: z.string().trim().min(6),
  answer: z.string().trim().min(10),
  category: z.string().trim().default("General"),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

landingRouter.post(
  "/admin/faqs",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    const input = faqSchema.parse(req.body);
    const created = await prisma.portalFaq.create({ data: input });
    sendSuccess(res, created, "FAQ created", 201);
  }),
);

landingRouter.patch(
  "/admin/faqs/:id",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    const input = faqSchema.partial().parse(req.body);
    const updated = await prisma.portalFaq.update({
      where: { id: req.params.id },
      data: input,
    });
    sendSuccess(res, updated, "FAQ updated");
  }),
);

landingRouter.delete(
  "/admin/faqs/:id",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    await prisma.portalFaq.delete({ where: { id: req.params.id } });
    sendSuccess(res, null, "FAQ deleted");
  }),
);

const testimonialSchema = z.object({
  clientName: z.string().trim().min(2),
  district: z.string().trim().min(2),
  serviceReceived: z.string().trim().min(2),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  reviewText: z.string().trim().min(10),
  photoUrl: z.string().trim().optional(),
  isVerified: z.boolean().default(false),
  isApproved: z.boolean().default(false),
  displayOrder: z.coerce.number().int().min(0).default(0),
});

landingRouter.post(
  "/admin/testimonials",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    const input = testimonialSchema.parse(req.body);
    const created = await prisma.clientTestimonial.create({ data: input });
    sendSuccess(res, created, "Client review added", 201);
  }),
);

landingRouter.patch(
  "/admin/testimonials/:id",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    const input = testimonialSchema.partial().parse(req.body);
    const updated = await prisma.clientTestimonial.update({
      where: { id: req.params.id },
      data: input,
    });
    sendSuccess(res, updated, "Client review updated");
  }),
);

landingRouter.delete(
  "/admin/testimonials/:id",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    await prisma.clientTestimonial.delete({ where: { id: req.params.id } });
    sendSuccess(res, null, "Client review deleted");
  }),
);

const districtUpdateSchema = z.object({
  availability: z
    .enum(["AVAILABLE", "ENQUIRY_BASED", "PARTNER_ASSISTED", "COMING_SOON"])
    .optional(),
  availableServices: z.array(z.string().trim()).optional(),
  notes: z.string().trim().max(400).optional(),
});

landingRouter.patch(
  "/admin/districts/:id",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    const input = districtUpdateSchema.parse(req.body);
    const updated = await prisma.districtCoverage.update({
      where: { id: req.params.id },
      data: input,
    });
    sendSuccess(res, updated, "District coverage updated");
  }),
);


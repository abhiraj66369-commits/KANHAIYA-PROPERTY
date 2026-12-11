import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { requireAuth } from "../middlewares/requireAuth.js";
import { requirePermission } from "../middlewares/rbac.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { AppError } from "../middlewares/errorHandler.js";
import { uploadImage } from "../config/upload.js";
import { uploadBufferToCloudinary } from "../services/document.service.js";

export const blogRouter = Router();

function slugify(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function sanitizeContent(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]*)/gi, "")
    .replace(/javascript:/gi, "")
    .trim();
}

function estimateReadingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(3, Math.ceil(words / 180));
}

function extractYoutubeId(input: string): string {
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const u = new URL(trimmed);
    const v = u.searchParams.get("v");
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
    const parts = u.pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1];
    if (last && /^[a-zA-Z0-9_-]{11}$/.test(last)) return last;
  } catch {
    // ignore
  }
  throw new AppError("Provide a valid 11-character YouTube video ID or YouTube URL", 422);
}

// ---------------------------------------------------------------------------
// Public routes
// ---------------------------------------------------------------------------

blogRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const category = typeof req.query.category === "string" ? req.query.category.trim() : undefined;
    const district = typeof req.query.district === "string" ? req.query.district.trim() : undefined;
    const search = typeof req.query.search === "string" ? req.query.search.trim() : undefined;
    const sort = req.query.sort === "popular" ? "popular" : "latest";
    const featured = req.query.featured === "true";

    const searchWords = search
      ? search
          .replace(/[-–—_/]+/g, " ")
          .split(/\s+/)
          .filter(Boolean)
      : [];

    const posts = await prisma.blogPost.findMany({
      where: {
        deletedAt: null,
        status: "PUBLISHED",
        publishedAt: { not: null },
        ...(category && category.toLowerCase() !== "all"
          ? { category: { equals: category, mode: "insensitive" } }
          : {}),
        ...(district && district.toLowerCase() !== "all"
          ? { districts: { has: district } }
          : {}),
        ...(featured ? { isFeatured: true } : {}),
        ...(searchWords.length > 0
          ? {
              AND: searchWords.map((word) => ({
                OR: [
                  { title: { contains: word, mode: "insensitive" } },
                  { titleHi: { contains: word, mode: "insensitive" } },
                  { excerpt: { contains: word, mode: "insensitive" } },
                  { excerptHi: { contains: word, mode: "insensitive" } },
                  { content: { contains: word, mode: "insensitive" } },
                  { contentHi: { contains: word, mode: "insensitive" } },
                  { category: { contains: word, mode: "insensitive" } },
                  { slug: { contains: word, mode: "insensitive" } },
                  { tags: { has: word.toLowerCase() } },
                ],
              })),
            }
          : {}),
      },
      orderBy:
        sort === "popular"
          ? [{ views: "desc" }, { likes: "desc" }]
          : [{ displayOrder: "asc" }, { publishedAt: "desc" }],
      select: {
        id: true,
        title: true,
        titleHi: true,
        slug: true,
        excerpt: true,
        excerptHi: true,
        category: true,
        tags: true,
        districts: true,
        coverImageUrl: true,
        coverAlt: true,
        coverAltHi: true,
        readingTimeEn: true,
        readingTimeHi: true,
        views: true,
        likes: true,
        isFeatured: true,
        status: true,
        displayOrder: true,
        lastReviewedAt: true,
        publishedAt: true,
        updatedAt: true,
        author: { select: { fullName: true } },
      },
    });
    sendSuccess(res, posts, "Blog posts fetched");
  })
);

blogRouter.get(
  "/videos",
  asyncHandler(async (_req, res) => {
    const videos = await prisma.videoResource.findMany({
      where: { isActive: true },
      orderBy: [{ isFeatured: "desc" }, { displayOrder: "asc" }, { createdAt: "desc" }],
    });
    sendSuccess(res, videos, "Video resources fetched");
  })
);

const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  language: z.enum(["en", "hi"]).default("en"),
});

blogRouter.post(
  "/newsletter",
  asyncHandler(async (req, res) => {
    const { email, language } = newsletterSchema.parse(req.body);
    const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
    if (existing) {
      if (existing.isActive) {
        return sendSuccess(
          res,
          { email, alreadySubscribed: true },
          "This email is already subscribed to KANHAIYA Property updates."
        );
      }
      await prisma.newsletterSubscriber.update({
        where: { email },
        data: { isActive: true, language },
      });
      return sendSuccess(
        res,
        { email, alreadySubscribed: false },
        "Your subscription has been reactivated."
      );
    }

    await prisma.newsletterSubscriber.create({ data: { email, language } });
    return sendSuccess(
      res,
      { email, alreadySubscribed: false },
      "Subscribed successfully to KANHAIYA Property Knowledge Centre updates.",
      201
    );
  })
);

// ---------------------------------------------------------------------------
// Admin routes (registered BEFORE /:slug so /admin/* isn't treated as a slug)
// ---------------------------------------------------------------------------

blogRouter.get(
  "/admin/all",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (_req, res) => {
    const posts = await prisma.blogPost.findMany({
      where: { deletedAt: null },
      include: { author: { select: { fullName: true } } },
      orderBy: [{ displayOrder: "asc" }, { updatedAt: "desc" }],
    });
    sendSuccess(res, posts, "Admin blog posts fetched");
  })
);

blogRouter.get(
  "/admin/videos",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (_req, res) => {
    const videos = await prisma.videoResource.findMany({
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    });
    sendSuccess(res, videos, "Admin video resources fetched");
  })
);

blogRouter.get(
  "/admin/subscribers",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (_req, res) => {
    const subscribers = await prisma.newsletterSubscriber.findMany({
      orderBy: { createdAt: "desc" },
    });
    sendSuccess(res, subscribers, "Newsletter subscribers fetched");
  })
);

blogRouter.post(
  "/upload-thumbnail",
  requireAuth,
  requirePermission("blog:manage"),
  uploadImage.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file?.buffer) throw new AppError("Thumbnail image file is required", 422);
    const { secureUrl } = await uploadBufferToCloudinary(
      req.file.buffer,
      "blog-thumbnails",
      req.file.originalname,
      "image"
    );
    sendSuccess(res, { fileUrl: secureUrl }, "Thumbnail uploaded to Cloudinary", 201);
  })
);

const postPayloadSchema = z.object({
  title: z.string().trim().min(5, "English title must be at least 5 characters"),
  titleHi: z.string().trim().optional(),
  slug: z.string().trim().optional(),
  excerpt: z.string().trim().optional(),
  excerptHi: z.string().trim().optional(),
  content: z.string().trim().min(20, "English content must be at least 20 characters"),
  contentHi: z.string().trim().optional(),
  seoTitle: z.string().trim().optional(),
  seoTitleHi: z.string().trim().optional(),
  seoDescription: z.string().trim().optional(),
  seoDescriptionHi: z.string().trim().optional(),
  category: z.string().trim().optional(),
  tags: z.array(z.string().trim()).default([]),
  districts: z.array(z.string().trim()).default([]),
  coverImageUrl: z.string().trim().optional(),
  coverAlt: z.string().trim().optional(),
  coverAltHi: z.string().trim().optional(),
  isFeatured: z.boolean().default(false),
  status: z.enum(["DRAFT", "IN_REVIEW", "PUBLISHED"]).optional(),
  publish: z.boolean().optional(),
  displayOrder: z.coerce.number().int().min(0).default(0),
});

function validateBilingualCompletenessForPublish(input: {
  title?: string;
  titleHi?: string;
  content?: string;
  contentHi?: string;
  status: "DRAFT" | "IN_REVIEW" | "PUBLISHED";
}) {
  if (input.status === "PUBLISHED") {
    if (!input.titleHi || input.titleHi.trim().length < 5) {
      throw new AppError("Hindi title (titleHi) is required before publishing a bilingual article.", 422);
    }
    if (!input.contentHi || input.contentHi.trim().length < 20) {
      throw new AppError("Complete Hindi content (contentHi) is required before publishing.", 422);
    }
  }
}

blogRouter.post(
  "/",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    const input = postPayloadSchema.parse(req.body);
    const resolvedStatus: "DRAFT" | "IN_REVIEW" | "PUBLISHED" =
      input.status ?? (input.publish ? "PUBLISHED" : "DRAFT");

    validateBilingualCompletenessForPublish({
      title: input.title,
      titleHi: input.titleHi,
      content: input.content,
      contentHi: input.contentHi,
      status: resolvedStatus,
    });

    const baseSlug = slugify(input.slug || input.title);
    const existingSlug = await prisma.blogPost.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const cleanContent = sanitizeContent(input.content);
    const cleanContentHi = input.contentHi ? sanitizeContent(input.contentHi) : null;

    const post = await prisma.blogPost.create({
      data: {
        authorId: req.user!.userId,
        title: input.title,
        titleHi: input.titleHi || null,
        slug: finalSlug,
        excerpt: input.excerpt || null,
        excerptHi: input.excerptHi || null,
        content: cleanContent,
        contentHi: cleanContentHi,
        seoTitle: input.seoTitle || null,
        seoTitleHi: input.seoTitleHi || null,
        seoDescription: input.seoDescription || null,
        seoDescriptionHi: input.seoDescriptionHi || null,
        category: input.category || "Tips & Guides",
        tags: input.tags,
        districts: input.districts,
        coverImageUrl: input.coverImageUrl || null,
        coverAlt: input.coverAlt || null,
        coverAltHi: input.coverAltHi || null,
        readingTimeEn: estimateReadingMinutes(cleanContent),
        readingTimeHi: cleanContentHi ? estimateReadingMinutes(cleanContentHi) : 7,
        isFeatured: input.isFeatured,
        status: resolvedStatus,
        displayOrder: input.displayOrder,
        lastReviewedAt: new Date(),
        publishedAt: resolvedStatus === "PUBLISHED" ? new Date() : null,
      },
    });
    sendSuccess(res, post, "Blog post created", 201);
  })
);

blogRouter.patch(
  "/:id",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    const existing = await prisma.blogPost.findFirst({ where: { id: req.params.id, deletedAt: null } });
    if (!existing) throw new AppError("Blog post not found", 404);

    const input = postPayloadSchema.partial().parse(req.body);
    const nextStatus = input.status ?? (input.publish === true ? "PUBLISHED" : input.publish === false ? "DRAFT" : existing.status);

    const nextTitleHi = input.titleHi !== undefined ? input.titleHi : existing.titleHi ?? "";
    const nextContentHi = input.contentHi !== undefined ? input.contentHi : existing.contentHi ?? "";

    validateBilingualCompletenessForPublish({
      title: input.title ?? existing.title,
      titleHi: nextTitleHi,
      content: input.content ?? existing.content,
      contentHi: nextContentHi,
      status: nextStatus,
    });

    const cleanContent = input.content ? sanitizeContent(input.content) : undefined;
    const cleanContentHi = input.contentHi !== undefined ? sanitizeContent(input.contentHi) : undefined;

    const updated = await prisma.blogPost.update({
      where: { id: existing.id },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.titleHi !== undefined ? { titleHi: input.titleHi || null } : {}),
        ...(input.excerpt !== undefined ? { excerpt: input.excerpt || null } : {}),
        ...(input.excerptHi !== undefined ? { excerptHi: input.excerptHi || null } : {}),
        ...(cleanContent !== undefined
          ? { content: cleanContent, readingTimeEn: estimateReadingMinutes(cleanContent) }
          : {}),
        ...(cleanContentHi !== undefined
          ? { contentHi: cleanContentHi || null, readingTimeHi: estimateReadingMinutes(cleanContentHi || "") }
          : {}),
        ...(input.seoTitle !== undefined ? { seoTitle: input.seoTitle || null } : {}),
        ...(input.seoTitleHi !== undefined ? { seoTitleHi: input.seoTitleHi || null } : {}),
        ...(input.seoDescription !== undefined ? { seoDescription: input.seoDescription || null } : {}),
        ...(input.seoDescriptionHi !== undefined ? { seoDescriptionHi: input.seoDescriptionHi || null } : {}),
        ...(input.category !== undefined ? { category: input.category || null } : {}),
        ...(input.tags !== undefined ? { tags: input.tags } : {}),
        ...(input.districts !== undefined ? { districts: input.districts } : {}),
        ...(input.coverImageUrl !== undefined ? { coverImageUrl: input.coverImageUrl || null } : {}),
        ...(input.coverAlt !== undefined ? { coverAlt: input.coverAlt || null } : {}),
        ...(input.coverAltHi !== undefined ? { coverAltHi: input.coverAltHi || null } : {}),
        ...(input.isFeatured !== undefined ? { isFeatured: input.isFeatured } : {}),
        ...(input.displayOrder !== undefined ? { displayOrder: input.displayOrder } : {}),
        status: nextStatus,
        lastReviewedAt: new Date(),
        publishedAt:
          nextStatus === "PUBLISHED"
            ? existing.publishedAt ?? new Date()
            : nextStatus === "DRAFT"
              ? null
              : existing.publishedAt,
      },
    });

    sendSuccess(res, updated, "Blog post updated");
  })
);

blogRouter.delete(
  "/:id",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    const existing = await prisma.blogPost.findFirst({ where: { id: req.params.id, deletedAt: null } });
    if (!existing) throw new AppError("Blog post not found", 404);
    await prisma.blogPost.update({ where: { id: existing.id }, data: { deletedAt: new Date() } });
    sendSuccess(res, null, "Blog post deleted");
  })
);

const videoSchema = z.object({
  title: z.string().trim().min(4),
  titleHi: z.string().trim().optional(),
  description: z.string().trim().optional(),
  descriptionHi: z.string().trim().optional(),
  youtubeId: z.string().trim().min(5),
  creatorName: z.string().trim().min(2),
  category: z.string().trim().min(2),
  isFeatured: z.boolean().default(false),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

blogRouter.post(
  "/admin/videos",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    const input = videoSchema.parse(req.body);
    const video = await prisma.videoResource.create({
      data: {
        ...input,
        youtubeId: extractYoutubeId(input.youtubeId),
      },
    });
    sendSuccess(res, video, "Video added", 201);
  })
);

blogRouter.patch(
  "/admin/videos/:id",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    const existing = await prisma.videoResource.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError("Video not found", 404);
    const input = videoSchema.partial().parse(req.body);
    const video = await prisma.videoResource.update({
      where: { id: existing.id },
      data: {
        ...input,
        ...(input.youtubeId ? { youtubeId: extractYoutubeId(input.youtubeId) } : {}),
      },
    });
    sendSuccess(res, video, "Video updated");
  })
);

blogRouter.delete(
  "/admin/videos/:id",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    await prisma.videoResource.delete({ where: { id: req.params.id } });
    sendSuccess(res, null, "Video removed");
  })
);

// ---------------------------------------------------------------------------
// Public single article & like routes (kept after /admin/* routes!)
// ---------------------------------------------------------------------------

blogRouter.post(
  "/:id/like",
  asyncHandler(async (req, res) => {
    const existing = await prisma.blogPost.findFirst({
      where: { id: req.params.id, deletedAt: null, status: "PUBLISHED" },
    });
    if (!existing) throw new AppError("Blog post not found", 404);
    const updated = await prisma.blogPost.update({
      where: { id: existing.id },
      data: { likes: { increment: 1 } },
      select: { id: true, likes: true },
    });
    sendSuccess(res, updated, "Article liked");
  })
);

blogRouter.get(
  "/:slug",
  asyncHandler(async (req, res) => {
    const post = await prisma.blogPost.findFirst({
      where: { slug: req.params.slug, deletedAt: null, status: "PUBLISHED", publishedAt: { not: null } },
      include: { author: { select: { fullName: true } } },
    });
    if (!post) throw new AppError("Blog post not found", 404);
    const updated = await prisma.blogPost.update({
      where: { id: post.id },
      data: { views: { increment: 1 } },
      include: { author: { select: { fullName: true } } },
    });
    sendSuccess(res, updated, "Blog post fetched");
  })
);

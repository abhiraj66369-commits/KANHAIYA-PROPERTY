import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { requireAuth } from "../middlewares/requireAuth.js";
import { requirePermission } from "../middlewares/rbac.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { AppError } from "../middlewares/errorHandler.js";

export const blogRouter = Router();

function slugify(title: string) {
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

// --- Public ---
blogRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const posts = await prisma.blogPost.findMany({
      where: { deletedAt: null, publishedAt: { not: null } },
      orderBy: { publishedAt: "desc" },
      select: {
        id: true, title: true, slug: true, category: true, tags: true,
        coverImageUrl: true, views: true, likes: true, publishedAt: true,
        author: { select: { fullName: true } },
      },
    });
    sendSuccess(res, posts, "Blog posts fetched");
  })
);

blogRouter.get(
  "/:slug",
  asyncHandler(async (req, res) => {
    const post = await prisma.blogPost.findFirst({
      where: { slug: req.params.slug, deletedAt: null, publishedAt: { not: null } },
      include: { author: { select: { fullName: true } } },
    });
    if (!post) throw new AppError("Blog post not found", 404);
    await prisma.blogPost.update({ where: { id: post.id }, data: { views: { increment: 1 } } });
    sendSuccess(res, post, "Blog post fetched");
  })
);

// --- Admin ---
const createPostSchema = z.object({
  title: z.string().min(5),
  content: z.string().min(20),
  category: z.string().optional(),
  tags: z.array(z.string()).default([]),
  coverImageUrl: z.string().url().optional(),
  publish: z.boolean().default(false),
});

blogRouter.post(
  "/",
  requireAuth,
  requirePermission("blog:manage"),
  asyncHandler(async (req, res) => {
    const input = createPostSchema.parse(req.body);
    const post = await prisma.blogPost.create({
      data: {
        ...input,
        slug: slugify(input.title),
        authorId: req.user!.userId,
        publishedAt: input.publish ? new Date() : null,
      },
    });
    sendSuccess(res, post, "Blog post created", 201);
  })
);

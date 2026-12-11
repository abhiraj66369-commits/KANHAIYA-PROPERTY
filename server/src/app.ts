import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { randomUUID } from "crypto";
import { env } from "./config/env.js";
import { corsOptions } from "./config/cors.js";
import { prisma } from "./config/prisma.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";
import { apiRouter } from "./routes/index.js";

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);

  app.use(helmet());
  app.options("*", cors(corsOptions));
  app.use(cors(corsOptions));
  app.use(express.json({ limit: "5mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser(env.COOKIE_SECRET));

  // Attach a request ID to every request for audit-log correlation.
  app.use((req, _res, next) => {
    req.headers["x-request-id"] = req.headers["x-request-id"] || randomUUID();
    next();
  });

  app.use(
    rateLimit({
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      max: env.RATE_LIMIT_MAX,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.get("/health", (_req, res) => res.json({ status: "ok", uptime: process.uptime() }));

  app.get("/sitemap.xml", async (_req, res) => {
    const base = env.APP_URL.replace(/\/+$/, "");
    const staticPaths = ["/", "/blog", "/land-records", "/rate-calculator", "/e-services", "/contact"];
    const posts = await prisma.blogPost.findMany({
      where: { deletedAt: null, status: "PUBLISHED", publishedAt: { not: null } },
      select: { slug: true, updatedAt: true },
    });

    const urls = [
      ...staticPaths.map(
        (p) =>
          `<url><loc>${base}${p}</loc><changefreq>weekly</changefreq><priority>${p === "/" || p === "/blog" ? "0.9" : "0.7"}</priority></url>`
      ),
      ...posts.map(
        (p) =>
          `<url><loc>${base}/blog/${p.slug}</loc><lastmod>${p.updatedAt.toISOString()}</lastmod><xhtml:link rel="alternate" hreflang="en" href="${base}/blog/${p.slug}?lang=en"/><xhtml:link rel="alternate" hreflang="hi" href="${base}/blog/${p.slug}?lang=hi"/><changefreq>monthly</changefreq><priority>0.8</priority></url>`
      ),
    ];

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>`
    );
  });

  app.use(`/api/${env.API_VERSION}`, apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

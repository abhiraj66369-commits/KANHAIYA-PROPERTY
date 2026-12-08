import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { randomUUID } from "crypto";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";
import { apiRouter } from "./routes/index.js";

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  const allowedAppUrl = env.APP_URL.replace(/\/+$/, "");

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        // No Origin header (same-origin requests, curl, server-to-server) — allow.
        if (!origin) return callback(null, true);

        // In development, accept any localhost/127.0.0.1 port. Vite shifts
        // ports automatically (5173 → 5174 → ...) whenever the default is
        // already in use, and locking CORS to one hardcoded port silently
        // breaks every single API call the moment that happens — it shows
        // up in the browser as a confusing "CORS request did not succeed"
        // with no useful server-side log line pointing at the real cause.
        if (env.NODE_ENV !== "production" && /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
          return callback(null, true);
        }

        // Production (and any non-localhost origin in dev): strict allow-list.
        if (origin.replace(/\/+$/, "") === allowedAppUrl) return callback(null, true);

        callback(new Error(`CORS: origin "${origin}" is not allowed`));
      },
      credentials: true,
    })
  );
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

  app.use(`/api/${env.API_VERSION}`, apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

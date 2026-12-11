import { z } from "zod";

const optionalUrlList = z.string().optional();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(4000),
  API_VERSION: z.string().default("v1"),

  // Primary frontend URL (used as default redirect target for OAuth and CORS allow-list)
  APP_URL: z.string().url().optional(),
  FRONTEND_URL: optionalUrlList,
  CLIENT_URL: optionalUrlList,
  CORS_ORIGINS: optionalUrlList,
  ALLOWED_CUSTOM_DOMAINS: optionalUrlList,
  ALLOWED_VERCEL_PREFIX: z.string().optional(),
  SOCKET_CORS_ORIGIN: optionalUrlList,

  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

  JWT_ACCESS_SECRET: z.string().min(16, "JWT_ACCESS_SECRET must be at least 16 chars"),
  JWT_REFRESH_SECRET: z.string().min(16, "JWT_REFRESH_SECRET must be at least 16 chars"),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
  COOKIE_SECRET: z.string().min(16),

  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000),
  RATE_LIMIT_MAX: z.coerce.number().default(200),

  LAND_RECORDS_MODE: z.enum(["mock", "live"]).default("mock"),

  GOOGLE_CLIENT_ID: z.string().trim().optional(),
  GOOGLE_CLIENT_SECRET: z.string().trim().optional(),
  GOOGLE_CALLBACK_URL: z.string().trim().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment configuration:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

function firstValidUrl(...candidates: (string | undefined)[]): string {
  for (const raw of candidates) {
    if (!raw) continue;
    for (const part of raw.split(",")) {
      const trimmed = part.trim().replace(/\/+$/, "");
      if (!trimmed) continue;
      try {
        return new URL(trimmed).origin;
      } catch {
        // ignore invalid entries when searching for primary URL
      }
    }
  }
  return "http://localhost:5173";
}

const data = parsed.data;
const resolvedAppUrl = firstValidUrl(data.APP_URL, data.FRONTEND_URL, data.CLIENT_URL, data.CORS_ORIGINS);

if (!data.APP_URL && !data.FRONTEND_URL && !data.CLIENT_URL) {
  console.error("❌ Invalid environment configuration: one of APP_URL, FRONTEND_URL, or CLIENT_URL is required");
  process.exit(1);
}

export const env = {
  ...data,
  APP_URL: resolvedAppUrl,
};

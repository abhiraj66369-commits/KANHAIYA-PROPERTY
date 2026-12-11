import type { CorsOptions } from "cors";
import { env } from "./env.js";
import { logger } from "./logger.js";
import { AppError } from "../middlewares/errorHandler.js";

const DEFAULT_CUSTOM_DOMAINS = ["kanhaiya-property.online"];

function parseCommaList(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeOrigin(raw: string): string | null {
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

function normalizeDomain(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase().replace(/\/+$/, "");
  if (!cleaned) return null;

  // Accept either a plain domain ("kanhaiya-property.online") or full URL ("https://www.kanhaiya-property.online")
  let hostname = cleaned;
  if (cleaned.includes("://")) {
    try {
      hostname = new URL(cleaned).hostname.toLowerCase();
    } catch {
      return null;
    }
  } else {
    hostname = cleaned.split("/")[0].split(":")[0];
  }

  hostname = hostname.replace(/^www\./, "").replace(/\.$/, "");
  if (!hostname || !/^[a-z0-9.-]+$/.test(hostname) || !hostname.includes(".")) {
    return null;
  }
  return hostname;
}

export interface CorsValidatorConfig {
  nodeEnv: string;
  explicitOriginsRaw: (string | undefined)[];
  customDomainsRaw?: string;
  vercelPrefix?: string;
}

export function buildOriginValidator(config: CorsValidatorConfig) {
  const explicitOrigins = new Set<string>();
  for (const rawList of config.explicitOriginsRaw) {
    for (const item of parseCommaList(rawList)) {
      const normalized = normalizeOrigin(item);
      if (normalized) explicitOrigins.add(normalized);
    }
  }

  const customDomains = new Set<string>(DEFAULT_CUSTOM_DOMAINS);
  for (const item of parseCommaList(config.customDomainsRaw)) {
    const domain = normalizeDomain(item);
    if (domain) customDomains.add(domain);
  }

  const vercelPrefix = config.vercelPrefix?.trim().toLowerCase() ?? "";

  return function isAllowedOrigin(origin: string | undefined): boolean {
    // Allow requests with no Origin header (same-origin, curl, health checks, server-to-server)
    if (!origin) return true;

    let parsed: URL;
    try {
      parsed = new URL(origin.trim());
    } catch {
      return false;
    }

    const protocol = parsed.protocol;
    const hostname = parsed.hostname.toLowerCase().replace(/\.$/, "");
    const normalizedOrigin = parsed.origin;

    // 1. Localhost origins — strictly allowed ONLY outside production
    if (
      config.nodeEnv !== "production" &&
      (protocol === "http:" || protocol === "https:") &&
      (hostname === "localhost" || hostname === "127.0.0.1")
    ) {
      return true;
    }

    // 2. Explicit env-configured origins (APP_URL, FRONTEND_URL, CLIENT_URL, CORS_ORIGINS, SOCKET_CORS_ORIGIN)
    if (explicitOrigins.has(normalizedOrigin)) {
      // Never allow localhost in production even if accidentally left in env
      if (config.nodeEnv === "production" && (hostname === "localhost" || hostname === "127.0.0.1")) {
        return false;
      }
      return true;
    }

    // Production/browser public domains must use HTTPS
    if (protocol !== "https:") {
      return false;
    }

    // 3. Legitimate Vercel deployment domains (*.vercel.app over HTTPS)
    if (hostname.endsWith(".vercel.app") && hostname.length > ".vercel.app".length) {
      if (vercelPrefix) {
        const sub = hostname.slice(0, -".vercel.app".length);
        return sub === vercelPrefix || sub.startsWith(`${vercelPrefix}-`);
      }
      return true;
    }

    // 4. Custom production domain(s) and their subdomains (e.g. kanhaiya-property.online, www.kanhaiya-property.online)
    for (const domain of customDomains) {
      if (hostname === domain || hostname.endsWith(`.${domain}`)) {
        return true;
      }
    }

    return false;
  };
}

export const isAllowedOrigin = buildOriginValidator({
  nodeEnv: env.NODE_ENV,
  explicitOriginsRaw: [
    env.APP_URL,
    env.FRONTEND_URL,
    env.CLIENT_URL,
    env.CORS_ORIGINS,
    env.SOCKET_CORS_ORIGIN,
  ],
  customDomainsRaw: env.ALLOWED_CUSTOM_DOMAINS,
  vercelPrefix: env.ALLOWED_VERCEL_PREFIX,
});

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      return callback(null, true);
    }

    logger.warn("CORS rejected request from disallowed origin", {
      origin,
      nodeEnv: env.NODE_ENV,
    });
    return callback(new AppError(`CORS: origin "${origin}" is not allowed`, 403));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "X-Request-Id"],
  optionsSuccessStatus: 204,
};


import { describe, it, expect } from "vitest";
import { buildOriginValidator } from "../config/cors.js";

describe("Dynamic CORS origin validator", () => {
  const prodValidator = buildOriginValidator({
    nodeEnv: "production",
    explicitOriginsRaw: [
      "https://kanhaiya-property.online/",
      " https://www.kanhaiya-property.online , https://portal.example.com/ ",
    ],
    customDomainsRaw: "kanhaiya-property.online",
  });

  const devValidator = buildOriginValidator({
    nodeEnv: "development",
    explicitOriginsRaw: ["http://localhost:5173"],
    customDomainsRaw: "kanhaiya-property.online",
  });

  it("allows requests without an Origin header", () => {
    expect(prodValidator(undefined)).toBe(true);
    expect(prodValidator("")).toBe(true);
  });

  it("allows custom production root, www, and subdomains over HTTPS", () => {
    expect(prodValidator("https://kanhaiya-property.online")).toBe(true);
    expect(prodValidator("https://www.kanhaiya-property.online")).toBe(true);
    expect(prodValidator("https://admin.kanhaiya-property.online")).toBe(true);
    expect(prodValidator("https://portal.example.com")).toBe(true);
  });

  it("allows legitimate Vercel production and preview deployment URLs over HTTPS", () => {
    expect(prodValidator("https://kanhaiya-property.vercel.app")).toBe(true);
    expect(prodValidator("https://kanhaiya-property-git-main-abhiraj.vercel.app")).toBe(true);
    expect(prodValidator("https://future-deploy-123.vercel.app")).toBe(true);
  });

  it("rejects lookalike domains that only contain vercel.app or kanhaiya-property.online", () => {
    expect(prodValidator("https://evil-kanhaiya-property.online")).toBe(false);
    expect(prodValidator("https://kanhaiya-property.online.evil.com")).toBe(false);
    expect(prodValidator("https://evil-vercel.app")).toBe(false);
    expect(prodValidator("https://vercel.app.attacker.com")).toBe(false);
    expect(prodValidator("https://unrelated-site.com")).toBe(false);
  });

  it("rejects insecure HTTP origins in production", () => {
    expect(prodValidator("http://kanhaiya-property.online")).toBe(false);
    expect(prodValidator("http://www.kanhaiya-property.online")).toBe(false);
    expect(prodValidator("http://kanhaiya-property.vercel.app")).toBe(false);
  });

  it("allows localhost only in development mode, never in production", () => {
    expect(devValidator("http://localhost:5173")).toBe(true);
    expect(devValidator("http://127.0.0.1:5174")).toBe(true);
    expect(prodValidator("http://localhost:5173")).toBe(false);
    expect(prodValidator("http://127.0.0.1:5173")).toBe(false);
  });

  it("enforces ALLOWED_VERCEL_PREFIX when configured", () => {
    const prefixed = buildOriginValidator({
      nodeEnv: "production",
      explicitOriginsRaw: [],
      customDomainsRaw: "kanhaiya-property.online",
      vercelPrefix: "kanhaiya-property",
    });

    expect(prefixed("https://kanhaiya-property.vercel.app")).toBe(true);
    expect(prefixed("https://kanhaiya-property-git-dev.vercel.app")).toBe(true);
    expect(prefixed("https://other-unrelated-app.vercel.app")).toBe(false);
  });
});


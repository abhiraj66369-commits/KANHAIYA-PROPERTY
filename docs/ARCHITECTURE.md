# Architecture Guide

## Stack
React 19 + Vite (client) · Express + Prisma + PostgreSQL (server) · shared TypeScript types/constants (shared) · JWT auth with httpOnly refresh cookies · Socket.io scaffolded for realtime (not yet wired to a feature).

## Layered dependency graph

```
shared/ (types, constants, validation shapes)
   │  imported directly by client (Vite alias @shared/*)
   │  imported via relative path by server (../../../shared/*  — see note below)
   ▼
database/prisma/schema.prisma  →  server/src/config/prisma.ts (singleton client)
   ▼
server/src/repositories/*  →  server/src/services/*  →  server/src/controllers/*  →  server/src/routes/*
   ▼
client/src/services/api/*  (typed Axios wrappers, one per route file)
   ▼
client/src/store (Zustand: authStore)  +  @tanstack/react-query (server cache)
   ▼
client/src/pages  →  client/src/components (common/ → feature-specific)
```

**Why the server imports `shared` via relative paths, not an alias:** Vite resolves `@shared/*` at bundle time for the client, but the server runs on `tsx`/`tsc` directly against the filesystem — there's no bundler step to rewrite the alias at runtime. Every server file that needs a shared constant imports it as `../../../shared/constants/whatever.js` (note the `.js` extension — required for Node ESM resolution even though the source is `.ts`).

## Module list (what actually exists)

| Module | Server | Client |
|---|---|---|
| Auth | `services/auth.service.ts`, JWT+refresh+OTP, RBAC middleware | `authStore.ts`, Login/Register/VerifyOtp pages |
| Rate Calculator | `services/rateCalculator.service.ts` — server-authoritative fee math | `RateCalculatorPage.tsx` |
| Land Records | Adapter pattern (`modules/landRecords.*`), mock now | `LandRecordsPage.tsx` |
| Property/Application | `services/property.service.ts`, 4-step wizard backend | `PropertyRegistrationPage.tsx` |
| Documents | Multer memory storage → streamed to Cloudinary (`config/cloudinary.ts`), admin verify/reject | `DocumentUploadCard.tsx` |
| Dashboard | Aggregate queries (user + portal-wide) | `DashboardPage.tsx` |
| Admin | Users, properties, approve/reject, 3 log feeds | `pages/admin/*`, `ActivityLogFeed.tsx` |
| Payments | Server recomputes fee from the property record (mock provider confirm) | `ApplicationDetailPage.tsx` |
| Appointments | Token generation per office/day | `ApplicationDetailPage.tsx` |
| Certificates | Gated on Approved + paid | `ApplicationDetailPage.tsx` |
| Notifications | List/mark-read | `NotificationBell.tsx` |
| AI Assistant | Real Google Gemini call, grounded in a fixed knowledge base (`services/ai.service.ts`) | `AIChatWidget.tsx` |
| Blog | Public read, admin write | `BlogListPage.tsx`, `BlogDetailPage.tsx` |

Every module now has both a working, tested API *and* a wired client page.

## Known sandbox limitations (read before assuming a bug)

- **No Prisma Client generated in this dev environment** — the binary download is blocked by network policy here. Code was type-checked against Prisma's default stub types plus explicit defensive annotations where needed. Run `npx prisma generate` locally as the very first step; several `any`-adjacent annotations in `admin.service.ts`/`certificate.service.ts` become unnecessary (but harmless) once real types are available.
- **No database migrations committed yet** — same root cause. Run `npx prisma migrate dev --name init` once locally to generate the initial migration; CI uses `prisma db push` in the meantime.

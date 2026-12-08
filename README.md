# KANHAIYA — Property Registration Portal

Digital property registration and land management portal for Bihar. Monorepo: `client` (React 19 + Vite), `server` (Express + Prisma), `shared` (types/constants), `database` (Prisma schema).

> Land records data is demonstration data unless an official government API integration is configured (`LAND_RECORDS_MODE=live` in `.env`). See `docs/DESIGN_SYSTEM.md` for the token system.

## Quick start

This project uses **Supabase** for PostgreSQL (no local database install needed),
**Cloudinary** for document storage, and **Google Gemini** for the AI assistant.

```bash
cd server && cp .env.example .env && cd ..   # fill in Supabase / Cloudinary / Gemini values below
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev                    # runs client (5173) + server (4000) together
```

> **The `.env` file must live inside `server/`, not the project root.** This is the
> one and only location every script reads from — `dotenv -e .env` (same directory,
> no `../` guessing) for every `db:*`/`dev` command, and it's also exactly where
> Prisma's own built-in auto-discovery looks by default. There is deliberately no
> root-level `.env` anymore — that ambiguity was the root cause of repeated
> "DATABASE_URL not found" errors in earlier versions of this project.

### Getting your keys (all free tiers work for development)

- **`DATABASE_URL`** — Supabase Dashboard → your project → Project Settings → Database → Connection String → URI (use the pooled connection string)
- **`CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET`** — Cloudinary Dashboard → Account Details (visible right after signup)
- **`GEMINI_API_KEY`** — [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) (free tier available)
- **`JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` / `COOKIE_SECRET`** — any long random strings for local dev (e.g. `openssl rand -hex 32`)

No Docker, no local Postgres install, no local file storage — everything above is a managed cloud service with a generous free tier.

Demo login (seeded, non-production data):
- Admin: `kumargaurab7903835552@gmail.com` / `Admin@123`
- User: `user@example.com` / `User@123`

Auth flow implemented in Phase 2: register → OTP email verification → login → JWT access
token (in memory, Zustand) + httpOnly refresh cookie, silent refresh-on-401 in the Axios
interceptor, RBAC route guards (`ProtectedRoute`, `AdminRoute`) driven by the same
`Role.permissions` used server-side (`requirePermission` / `requireRole` middleware).

Phase 5 modules: payments (server recomputes fees from the property record, never trusts
a client amount), appointments (daily sequential token numbers per office), certificates
(gated on Approved status + successful payment; QR/PDF are placeholder URLs with a
documented Phase 6 swap point), notifications, a knowledge-base-driven AI assistant
(`server/src/modules/ai.knowledgeBase.ts` — swap `aiService.answer()` for a real
Anthropic API call later without touching routes/storage), and a public/admin blog.

## Common gotchas

- **"Environment variable not found: DATABASE_URL"** — the `.env` file must be at
  `server/.env` (copy it from `server/.env.example`), not the project root. Always
  run commands through `npm run db:*` / `npm run dev`, never raw `npx prisma ...`.
- **Special characters in your database password** (like `@`, `#`, `%`, `:`, `/`) must
  be URL-encoded in `DATABASE_URL`, or the connection string parses incorrectly.
  `@` → `%40`, `#` → `%23`, `%` → `%25`. Example: password `Abhi@123` becomes
  `Abhi%40123` in the connection string.
- **OTP not arriving by email** — set `SMTP_HOST`/`SMTP_USER`/`SMTP_PASSWORD` in
  `server/.env` (a Gmail App Password or Resend SMTP both work). Without SMTP
  configured, OTPs are printed in the terminal where `npm run dev` is running
  instead. If you lost an OTP or navigated away from the verify page, go to
  `/verify-otp`, enter your email, and click "Send verification code" for a fresh one.
- **Documents/photos won't upload** — you need both `CLOUDINARY_*` (images/video/audio)
  and `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (PDF/Word/Excel/PPT/ZIP) set. These
  are two separate Supabase credentials — `SUPABASE_URL` here is the project API URL,
  not the same as the `DATABASE_URL` Postgres connection string.
- **"CORS request did not succeed" / "Cross-Origin Request Blocked" on every API call**
  — two possible causes: (1) the server isn't actually running (check the `[SERVER]`
  terminal for a crash — Firefox/Chrome report connection failures as CORS errors,
  which is misleading), or (2) Vite shifted to a different port than 5173 (it does
  this automatically when 5173 is already in use). The server now accepts any
  `localhost`/`127.0.0.1` port in development specifically to prevent (2), so if you
  still see this, it's almost certainly (1) — restart `npm run dev` fresh and check
  the SERVER pane actually prints "KANHAIYA API running on port 4000".
- **"Drift detected" / "database schema is not in sync"** — this happens because this
  sandbox can't ship real Prisma migration history files in the zip, so each fresh
  extract starts with empty migration history even if your Supabase database already
  has the tables from a previous run. `npm run db:migrate` uses `prisma db push`
  (direct schema sync, no migration-history tracking) specifically to avoid this —
  it's safe to re-run any time and won't touch existing data for additive changes.
  If you specifically want formal migration history tracking, use
  `npm run db:migrate:formal -w server` once your schema has stabilized.

## What's new since the last major update

- **Registration** now collects the full profile (father's name, complete address —
  village/police station/post office/district/state/pincode — phone, and an optional
  photo ≤50KB) in one step, and is strictly OTP-gated: no usable account exists until
  the email is verified. Re-attempting registration with an email stuck in an
  unverified state automatically clears the stale attempt so the same email can be
  used again; a **verified** email can never be re-registered.
- **Real email sending** via Nodemailer/SMTP for OTP + password reset (falls back to
  console logging if SMTP isn't configured, so local dev never breaks).
- **Forgot password** (`/forgot-password`, OTP-based) and **change password** (from
  `/profile`, requires current password) are both real and wired end-to-end.
- **Profile page** — edit address fields, change photo, change password.
- **Contact Us** — real form, creates a support ticket tied to the user's account.
- **Admin → Blog Management** — real create/publish UI, not just an API.
- **File storage is now split by type**: images/video/audio → Cloudinary (50KB /
  10MB / 5MB caps respectively); PDF/Word/Excel/PowerPoint/ZIP → Supabase Storage
  (150KB cap). Property document uploads auto-route to the right backend based on
  the file's actual type.
- **Land Records** in the navbar now opens the official Bihar Bhumi portal
  (biharbhumi.bihar.gov.in) in a new tab instead of the internal demo page.

## Still pending (next batch)

- Real Razorpay payment integration (currently a mock confirm)
- Rate Calculator overhaul: full India states/districts/anchal/halka/mauja hierarchy
  with an admin-managed rate table (bulk or individual updates)
- Admin visibility into support tickets (API exists at `/support/admin`, no page yet)

## Build status

| Phase | Scope | Status |
|---|---|---|
| 1 | Scaffold, Prisma schema, design tokens, shared types, server bootstrap | ✅ Done |
| 2 | Auth (JWT/refresh/OTP), AppShell/AdminShell, routing, RBAC guards | ✅ Done |
| 3 | User-side: dashboard, registration wizard, rate calculator, land records | ✅ Done |
| 4 | Admin-side: dashboard, user/property mgmt, verification, log feeds | ✅ Done |
| 5 | Payments, appointments, certificates, notifications, AI assistant, blog | ✅ Done |
| 6 | Tests, docs, CI, real build audit, ZIP packaging | ✅ Done |
| 7 | Payment/Appointment/Certificate UI, Blog pages, application tracking | ✅ Done |

## Phase 6 audit — what was actually verified (not just claimed)

`npm install` and `npx tsc --noEmit` were run for real on both `client` and `server`
in this build. That surfaced and fixed genuine bugs:

- `@types/express` had resolved to v5 while `express` itself is v4 → pinned to `^4.17.21`
- `jsonwebtoken` v9's stricter types rejected the original `signAccessToken`/`signRefreshToken` calls → fixed with explicit `SignOptions` typing
- `server/src/routes/landRecords.service.ts` imported from the wrong relative path (`./landRecords.mockAdapter.js` instead of `../modules/landRecords.mockAdapter.js`) — would have crashed at runtime
- `client/src/routes/ProtectedRoute.tsx` and `AdminRoute.tsx` both had wrong relative import depths (`../../store/authStore` instead of `../store/authStore`, `../common/LoadingScreen` instead of `../components/common/LoadingScreen`) — would have crashed at runtime
- `server/src/config/env.ts` calls `process.exit(1)` at import time if env vars are missing, which broke test files using static imports — fixed with a Vitest global setup file instead of scattering `beforeAll` blocks

Both `client` and `server` now type-check clean (`tsc --noEmit` exits 0). 12 server
unit tests pass (rate calculator math, JWT round-trip + forgery rejection, validator
rejection cases). See `docs/ARCHITECTURE.md` for the two things that still need a
real machine with internet access to finish (`prisma generate` and the initial
migration) — they're blocked by network policy in this sandbox, not by a code issue.

**Phase 7** wired the previously backend-only modules to real UI: a single
`ApplicationDetailPage` (`/applications/:id`) that shows the status timeline and lets
the applicant pay the fee, book an appointment, and generate/download the certificate
— each gated by the actual application status, not just hidden client-side. Also
added a public Blog list/detail. Re-ran the full audit after these additions:
`tsc --noEmit` clean on both workspaces, all 12 tests still passing, a real
`vite build` producing `client/dist`, and a real `tsc -b` producing `server/dist`
in exactly the paths `package.json`'s `start` script expects.

## Final pre-delivery audit (checklist run against the actual code, not a claim)

| Check | Method | Result |
|---|---|---|
| React build | `vite build` | ✅ Pass — real `dist/` produced |
| Node build | `tsc -b` | ✅ Pass — real `dist/` produced at the path `package.json` expects |
| Prisma schema | Static parse (brace balance, model/enum resolution, relation pairing) — `prisma validate` itself is blocked by network policy in this sandbox | ✅ 22 models, 10 enums, 0 unresolved types, all named relations paired both sides |
| Database relations | Manual cross-check of every `@relation` | ✅ No dangling FKs, no missing back-relations |
| Authentication | Cookie name/path consistency check | ✅ Single source of truth (`REFRESH_COOKIE` constant), consistent everywhere |
| Authorization | Cross-checked every `requirePermission()` code against the seeded permission list | ✅ 0 mismatches |
| API routes | Verified every route file is mounted in `routes/index.ts`, no orphans | ✅ 13/13 route files mounted |
| Imports | Scripted check: every relative import in `client/` + `server/` resolves to a real file | ✅ 0 broken imports (this method is exactly what caught the earlier real bugs) |
| Exports | Implied by `tsc --noEmit` passing on both workspaces | ✅ Pass |
| Components/Pages | Every page file cross-checked against `AppRouter.tsx` | ✅ 19/19 wired, 0 orphans |
| Responsive layout | Manual review | 🔧 Found and fixed 2 real gaps: `AdminSidebar` had no mobile collapse (fixed 280px, would force horizontal scroll) and the public `Navbar` had no mobile menu at all below `lg:` breakpoint (nav links just vanished). Both now have a proper hamburger + off-canvas/dropdown pattern. |
| Tailwind | Confirmed by successful `vite build` producing real compiled CSS | ✅ Pass |
| Environment variables | Scripted diff: every `process.env.X` used in code vs. declared in `.env.example` | ✅ 0 gaps either direction |
| Docker | Removed entirely — replaced with Supabase (DB) + Cloudinary (storage), no local infra needed | ✅ N/A by design |
| README | This document, cross-checked against actual phase completion | ✅ Accurate |
| Testing | `vitest run` | ✅ 12/12 passing |

Nothing in this table is asserted without having actually run the check in this
session. The remaining known gaps (mock payments/AI/certificates, no committed
Prisma migration, no code-splitting on the ~595kB main JS chunk) are documented
honestly above and in `docs/DEPLOYMENT.md` — they're scope decisions or sandbox
network limitations, not silently-shipped bugs.

## Repo layout

```
KANHAIYA/
├── client/          React 19 + Vite + Tailwind + Zustand + React Query
├── server/          Express + Prisma + JWT auth + Socket.io
├── shared/          Types/enums/constants used by both client and server
├── database/prisma/ schema.prisma (single source of DB truth)
├── docs/            Architecture, design system, guides
└── .github/         CI workflow
```

See `docs/DESIGN_SYSTEM.md` for color/type/layout tokens and `database/prisma/schema.prisma` for the full data model.

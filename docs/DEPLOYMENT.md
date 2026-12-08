# Deployment Guide

## Before you deploy anywhere — required local steps

This project was built in a sandboxed environment without access to the Prisma
engine binary CDN, so real migration history files were never generated here.
Also note: the `.env` file lives at `server/.env` (copy from `server/.env.example`),
not the project root — every script (`dotenv -e .env`) and Prisma's own built-in
auto-discovery both read from that exact location, which is also the working
directory these commands run in.

```bash
cd server
cp .env.example .env   # fill in real values
npx dotenv -e .env -- npx prisma generate --schema=../database/prisma/schema.prisma
npx dotenv -e .env -- npx prisma db push --schema=../database/prisma/schema.prisma
```

The first generates the real Prisma Client types (some defensive `any`-adjacent
type annotations in `admin.service.ts` and `certificate.service.ts` become
redundant but harmless once this runs). The second syncs the schema straight to
your database — safe to re-run any time, no migration-history file needed. Once
your schema has stabilized and you want proper migration history for a team/
production setup, switch to `prisma migrate dev --name init` instead (this
generates real `.sql` migration files under `database/prisma/migrations/` that
you should commit to your own repo going forward).

## Services used (all free-tier friendly)

| Purpose | Service | Where to get credentials |
|---|---|---|
| PostgreSQL database | Supabase | Project Settings → Database → Connection String |
| Document storage | Cloudinary | Dashboard → Account Details |
| AI assistant | Google Gemini | aistudio.google.com/app/apikey |

No Docker and no local database install are required — see `.env.example` for
every variable.

## Local development

```bash
cd server && cp .env.example .env && cd ..   # fill in Supabase/Cloudinary/Gemini values
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

## Production deployment

This is a standard two-service deployment — deploy `client/` and `server/`
separately from the same repo:

- **Client** (Vercel / Netlify): set the project root to `client/`, build
  command `npm run build`, output directory `dist`. Set `VITE_API_URL` to
  your deployed server's URL.
- **Server** (Render / Railway / Fly.io): set the project root to `server/`,
  build command `npm run build`, start command `npm start`. Set all the
  server-side env vars from `.env.example` (Supabase `DATABASE_URL`,
  Cloudinary keys, Gemini key, JWT secrets).

Because Prisma talks directly to Supabase's Postgres over the network, there's
no database server to host yourself.

## Production considerations not yet implemented (be aware before going live)

- **Payments**: `paymentService.confirm()` is a mock — it trusts a client-
  supplied `providerReferenceId` without verifying a real payment gateway
  signature. Do not go live without wiring real Razorpay (or equivalent)
  signature verification first.
- **Certificates**: QR codes and PDFs are placeholder URLs, not real files.
- **AI Assistant**: now calls real Google Gemini (`GEMINI_API_KEY`), grounded
  in a fixed knowledge base via system instructions, with an honest fallback
  if the key is missing or the call fails. It will not answer outside that
  knowledge — by design, not a bug, per the spec's "never invent official
  information" rule.
- **Land Records**: `LAND_RECORDS_MODE=mock` by default — all results are
  clearly-labeled demo data, not real government records.
- **Email**: OTPs are logged to the server console in development, not
  actually emailed. Configure `SMTP_*` and wire a real send call before
  registration/email-verification will work for real users.

## Environment variables

See `server/.env.example` — every variable used across all modules
is documented there with inline comments.

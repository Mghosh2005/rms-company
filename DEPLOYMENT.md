# Production Deployment Guide — Neon PostgreSQL, Cloudinary, Resend & Vercel

> **Isolation Rule:** Deploy `Mghosh2005/rms-company` as its **own separate Vercel project, Neon database, and domain**. Never overwrite or deploy into `https://restaurant-management-system-one-kappa.vercel.app` or push commits to `Das-R10/RestaurantManagementSystem`.

---

## 1. Neon PostgreSQL Setup

1. Create a new Neon project (separate from any restaurant operational tenant DB).
2. Copy both connection strings from the Neon dashboard:
   - **Pooled connection string** -> set as `DATABASE_URL` with `?sslmode=require&pgbouncer=true&connection_limit=5`.
   - **Direct connection string** -> set as `DIRECT_URL` with `?sslmode=require`.
3. Do **not** run destructive reset commands (`prisma migrate reset` or `--force-reset`) against staging or production databases.

---

## 2. Cloudinary Setup (Persistent Media Storage)

1. Sign in to Cloudinary and copy your **Cloud Name**, **API Key**, and **API Secret**.
2. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in Vercel environment variables.
3. Core product screenshots inside `/public/screenshots/` and branding marks inside `/public/branding/` remain read-only static assets (`storageProvider = SYSTEM`). New images/videos uploaded from `/admin/media` are persisted to folder `rms-company/media` on Cloudinary CDN and cleaned up on deletion.

---

## 3. Resend Setup (Transactional Sales Lead Notifications)

1. Generate a **Resend API Key** (`RESEND_API_KEY`) and set the receiving sales inbox (`LEAD_NOTIFICATION_EMAIL`).
2. For initial verification, Resend permits sending from `onboarding@resend.dev` to verified test recipients; before going live, verify your company domain inside Resend DNS settings (SPF / DKIM) and configure `RESEND_FROM_EMAIL` (e.g. `RMS Advisory <hello@yourdomain.com>`).
3. Lead delivery errors in Resend never drop customer enquiries — every enquiry persists transactionally inside PostgreSQL first.

---

## 4. Vercel Deployment & Domain Configuration

1. Generate a secure session signing secret:
   ```bash
   openssl rand -hex 32
   ```
   Set it as `AUTH_SECRET` in Vercel Project Settings (Production & Preview).
2. Configure all environment variables from [ENV_REFERENCE.md](./ENV_REFERENCE.md) inside Vercel Project Settings.
3. Verify build settings match [vercel.json](./vercel.json):
   - **Build Command:** `npm run vercel-build` (`scripts/vercel-build.mjs`, which normalizes Neon `-pooler` / Vercel Postgres env vars, runs `prisma migrate deploy`, runs `prisma generate`, executes idempotent initial seeding automatically when `ADMIN_SEED_EMAIL` and `>=12`-char `ADMIN_SEED_PASSWORD` are present, and runs `next build`)
   - **Framework Preset:** Next.js (`Node.js 22.x` / `24.x`)
4. Deploy to Vercel Preview / Production and confirm `GET https://<your-domain>/api/health` returns `{"ok":true,"database":"connected"}`.
5. Run the initial production seed **once** against the Neon database with `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD` exported securely in CLI:
   ```bash
   npx tsx prisma/seed.ts
   ```
6. Sign in at `https://<your-domain>/admin/login` and configure verified contact details, social URLs, and canonical domain inside `/admin/company`.
7. Add your custom domain inside **Vercel Project Settings → Domains**, point your apex `A` record (`76.76.21.21`) or `CNAME` (`cname.vercel-dns.com`) per Vercel DNS prompts, set `NEXT_PUBLIC_SITE_URL` + `CompanySettings.canonicalBaseUrl` to your HTTPS custom domain, and verify `/sitemap.xml`, `/robots.txt`, and `/admin` `X-Robots-Tag: noindex, nofollow`.

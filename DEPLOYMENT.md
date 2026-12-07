# Deployment Guide — RMS Company Website

> **Isolation Rule:** Deploy this repository as its **own separate project and domain**. Never overwrite or deploy into the operational RMS SaaS app (`https://restaurant-management-system-one-kappa.vercel.app`) or push commits to `Das-R10/RestaurantManagementSystem`.

---

## 1. Prerequisites

1. **Separate Hosted PostgreSQL Database** (Neon, Supabase, or RDS):
   - Provision a pooled runtime `DATABASE_URL` (with `?sslmode=require&pgbouncer=true&connection_limit=5`).
   - Provision an unpooled direct `DIRECT_URL` (with `?sslmode=require`) for Prisma migrations.
   - Keep this database completely separate from any restaurant tenant operational database.
2. **Hosting Platform (Vercel / Node.js Container)** with automatic HTTPS / TLS.

---

## 2. Production Environment Variables

Configure these in your deployment environment before building (see [`ENV_REFERENCE.md`](./ENV_REFERENCE.md)):
- `DATABASE_URL` (Required)
- `DIRECT_URL` (Required)
- `AUTH_SECRET` (Required — `openssl rand -hex 32`)
- `NEXT_PUBLIC_SITE_URL` (Required once domain is finalized — e.g. `https://rms.yourdomain.com`)
- `NEXT_PUBLIC_RMS_DEMO_URL` (Set to `https://restaurant-management-system-one-kappa.vercel.app`)
- `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` (Set strong initial credentials before running initial seed)
- `LEAD_NOTIFICATION_WEBHOOK_URL` / `LEAD_NOTIFICATION_WEBHOOK_SECRET` (Optional webhook for instant sales alerts)

---

## 3. Build & Migration Steps

1. Set the Vercel / CI build command to:
   ```bash
   npm run vercel-build
   ```
   (`prisma migrate deploy && prisma generate && next build`)
2. Run initial seed **once** on a fresh database (never run destructive resets on live CRM data):
   ```bash
   npx tsx prisma/seed.ts
   ```
3. Sign in immediately at `https://<your-domain>/admin/login`, open `/admin/company`, and enter your verified company email, sales email, phone, WhatsApp number, office address, working hours, and canonical domain URL.
4. Confirm `/sitemap.xml` and `/robots.txt` reflect your configured canonical domain and exclude `/admin/*`.

---

## 4. Media Storage Note for Serverless Deployments

Local uploads written to `/public/uploads/` work cleanly on persistent Node.js servers/containers. On ephemeral serverless platforms such as Vercel Functions, files written to local disk at runtime do not persist across deployments/instances; connect an object storage bucket (S3 / Cloudflare R2 / Vercel Blob) in `src/app/api/admin/media/route.ts` if admins will upload new assets directly in production.

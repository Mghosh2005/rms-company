# Environment Variables Reference

| Variable | Required | Scope | Description |
| :--- | :--- | :--- | :--- |
| `DATABASE_URL` | **Required** | Server | Pooled Neon PostgreSQL connection string for Prisma Client runtime (`?sslmode=require&pgbouncer=true&connection_limit=5`). |
| `DIRECT_URL` | **Required** | Build / CLI | Direct unpooled Neon PostgreSQL connection string used by `prisma migrate deploy`. |
| `AUTH_SECRET` | **Required (Prod)** | Server | At least 16 characters (`>= 32` random hex chars via `openssl rand -hex 32` recommended) signing `rms_company_admin_session` cookies with HMAC-SHA256. Production throws if unset. |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Server & Client | Canonical public site URL used by `sitemap.ts`, `robots.ts`, and metadata fallback when `CompanySettings.canonicalBaseUrl` is blank. |
| `NEXT_PUBLIC_RMS_DEMO_URL` | Recommended | Server & Client | Verified deployed RMS product URL (`https://restaurant-management-system-one-kappa.vercel.app`). |
| `CLOUDINARY_CLOUD_NAME` | **Required for Uploads** | Server | Cloudinary cloud name for persistent CDN image & video uploads. |
| `CLOUDINARY_API_KEY` | **Required for Uploads** | Server | Cloudinary API key for server-side upload and deletion calls. |
| `CLOUDINARY_API_SECRET` | **Required for Uploads** | Server | Cloudinary API secret (never exposed in frontend bundles). |
| `RESEND_API_KEY` | **Required for Email** | Server | Resend API key for transactional sales lead and demo notification emails. |
| `LEAD_NOTIFICATION_EMAIL` | **Required for Email** | Server | Business inbox email receiving lead and demo enquiries from `/api/leads` (falls back to `CompanySettings.salesEmail` / `companyEmail` if set). |
| `RESEND_FROM_EMAIL` | Optional | Server | Verified sender address in Resend (defaults to `RMS Advisory <onboarding@resend.dev>` until custom domain verification completes). |
| `ADMIN_SEED_EMAIL` | **Required for Seed** | CLI only | Initial `SUPER_ADMIN` email created during `npm run db:seed`. |
| `ADMIN_SEED_PASSWORD` | **Required for Seed** | CLI only | Initial `SUPER_ADMIN` password (`>= 12` chars) hashed with `bcryptjs` during `npm run db:seed`. |
| `SALES_ADMIN_SEED_EMAIL` | Optional (Seed) | CLI only | Optional secondary `ADMIN` advisor account created by `npm run db:seed` when paired with `SALES_ADMIN_SEED_PASSWORD`. |
| `SALES_ADMIN_SEED_PASSWORD` | Optional (Seed) | CLI only | Password (`>= 12` chars) for optional secondary sales advisor seed account. |
| `LEAD_NOTIFICATION_WEBHOOK_URL` | Optional | Server | Optional HTTPS webhook notified alongside Resend email on new enquiries. |
| `LEAD_NOTIFICATION_WEBHOOK_SECRET` | Optional | Server | Sent in `x-rms-webhook-secret` header on outgoing webhook alerts. |

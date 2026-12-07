# Environment Variables Reference

| Variable | Required | Scope | Description |
| :--- | :--- | :--- | :--- |
| `DATABASE_URL` | Yes | Server | Pooled PostgreSQL connection URL for Prisma Client runtime (`?sslmode=require&pgbouncer=true&connection_limit=5`). |
| `DIRECT_URL` | Yes | Build / CLI | Direct unpooled PostgreSQL URL used by `prisma migrate deploy`. |
| `SHADOW_DATABASE_URL` | Local dev only | CLI | Optional shadow database URL for `prisma migrate dev`. |
| `AUTH_SECRET` | Yes (Prod) | Server | >= 16-char (32+ hex recommended) HMAC-SHA256 secret signing `rms_company_admin_session` cookies. Production throws if unset. |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Server & Client | Configurable canonical base URL used by `sitemap.ts`, `robots.ts`, and metadata fallback when `CompanySettings.canonicalBaseUrl` is empty. |
| `NEXT_PUBLIC_RMS_DEMO_URL` | Recommended | Server & Client | Live deployed RMS SaaS product URL (`https://restaurant-management-system-one-kappa.vercel.app`). |
| `LEAD_NOTIFICATION_WEBHOOK_URL` | Optional | Server | HTTPS webhook receiver notified asynchronously when a prospect submits an enquiry on `POST /api/leads`. |
| `LEAD_NOTIFICATION_WEBHOOK_SECRET` | Optional | Server | Sent in `x-rms-webhook-secret` header on outgoing lead notifications. |
| `ADMIN_SEED_EMAIL` | Seed only | CLI | Initial `SUPER_ADMIN` email created during `prisma/seed.ts`. Defaults to `admin@rms-company.local`. |
| `ADMIN_SEED_PASSWORD` | Seed only | CLI | Initial `SUPER_ADMIN` password created during `prisma/seed.ts`. Defaults to `ChangeMeAdmin!2026`. |

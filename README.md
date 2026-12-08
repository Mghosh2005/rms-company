# RMS — Restaurant Management System (Company Website, Direct-Sales CRM & Admin CMS)

A standalone, dark editorial company website, lead-capture CRM, and dynamic CMS built for **RMS (Restaurant Management System)** — completely separate from the operational RMS SaaS repository (`https://github.com/Das-R10/RestaurantManagementSystem.git`).

---

## Business Model

RMS operates strictly on a **direct consultative sales model**:
- Every interested restaurant, café, food truck, or hospitality group contacts RMS directly via the centralized contact workflow (`/contact` or the global modal).
- There is **no** self-service subscription checkout, **no** online payment gateway, **no** automated demo calendar confirmation, and **no** self-service account creation on this marketing website.
- All pricing cards (`Starter`, `Pro`, `Custom`) enforce exact `"Contact RMS"` CTAs that pre-populate the lead enquiry context.
- Every enquiry is recorded into PostgreSQL (`Lead` + `DemoBooking` when a product demonstration is requested) for manual outreach by the RMS team.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack, TypeScript `strict: true`)
- **Styling & Motion**: Tailwind CSS v4, `Instrument Serif`, `Cormorant Garamond`, `Manrope`, `JetBrains Mono`, GSAP (`ScrollTrigger`), Lenis smooth scroll (`prefers-reduced-motion` compliant), Lucide icons
- **Database & ORM**: Neon/PostgreSQL + Prisma ORM (`prisma/schema.prisma`, SQL migrations, env-configured seed)
- **Media Storage & Email**: Cloudinary CDN server-side upload/delete SDK (`src/lib/cloudinary.ts`) + Resend transactional sales notifications (`src/lib/email.ts`)
- **Authentication & Security**: Server-verified `AdminSession` table + HMAC-SHA256 signed `HttpOnly` cookies, `bcryptjs` hashing, `SUPER_ADMIN` / `ADMIN` RBAC, Zod validation, shared PostgreSQL rate limiting (`RateLimitBucket`), same-origin/CSRF checks, magic-byte upload validation, HTTP security headers, and `AuditLog` tracking
- **Testing**: Vitest + Playwright visual/E2E verification across 320px–1920px viewports

---

## Public & Admin Routes

### Public Routes
- `/` — 9-section editorial storytelling homepage
- `/features` — Filterable capability catalog across 5 categories with honest `Live` / `Beta` / `Upcoming` indicators
- `/solutions` — Tailored pages for Food Trucks, Cafés, Restaurants, and Established & Premium Brands
- `/pricing` — Starter, Pro, Custom plans + modular Add-ons catalog (`Contact RMS` direct enquiry)
- `/demo` — Genuine product screenshots, verified deployed demo URL, and manual personalized demo request form
- `/about` — Hospitality technology vision & operational thesis
- `/contact` — Dynamic Company Settings channels (hiding unconfigured fields) + centralized enquiry form
- `/privacy` & `/terms` — Privacy and commercial engagement terms

### Admin Routes (`/admin/**`)
- `/admin/login` — Secure sign-in
- `/admin` — Sales pipeline & activity overview
- `/admin/leads` — Centralized CRM (search, filters, 8 pipeline statuses, assignment, follow-up dates, internal notes, activity history, CSV export)
- `/admin/demos` — Manual demo enquiry queue (no auto-booking)
- `/admin/pricing` — Plan, setup fee, feature list, order, and visibility editor
- `/admin/features` — Feature CRUD + category + live/beta/upcoming badges
- `/admin/addons` — Add-on catalogue & plan associations
- `/admin/content` — CMS page/section editor with Draft, authenticated Preview (`?preview=1`), Publish, and Visibility toggles
- `/admin/faqs` — FAQ CRUD & ordering
- `/admin/testimonials` — Admin-approved genuine testimonials only (zero fake seed data)
- `/admin/company` — Dynamic brand, email, phone, WhatsApp, address, hours, social URLs, canonical domain & live demo URLs
- `/admin/media` — Image/video uploads, alt text, categories, previews
- `/admin/users` — `SUPER_ADMIN`-only admin user & role governance
- `/admin/seo` — Per-route metadata, OG tags, canonical paths & robots flags
- `/admin/audit-logs` — Immutable security & editorial audit trail

---

## Local Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Provision PostgreSQL & environment variables:**
   Copy `.env.example` to `.env` and configure `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET` (>= 32 hex chars), `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD` (>= 12 chars), `CLOUDINARY_*`, `RESEND_API_KEY`, and `LEAD_NOTIFICATION_EMAIL`.
   *(For local Prisma Postgres development, run `npx prisma dev -n rmsweb -P 51217 --shadow-db-port 51218` and append `?sslmode=disable&pgbouncer=true&connection_limit=5` to `DATABASE_URL`.)*

3. **Apply migrations & seed initial data:**
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```
   *(All admin seed credentials are read strictly from environment variables — zero passwords are stored in code.)*

5. **Run development server:**
   ```bash
   npm run dev
   ```

6. **Run verification checks:**
   ```bash
   npm run typecheck
   npm run lint
   npm run test
   npm run build
   ```

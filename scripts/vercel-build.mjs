import { execSync } from "node:child_process";

try {
  process.loadEnvFile?.(".env");
} catch {
  // Environment variables provided directly by Vercel / CI
}

function run(cmd, env) {
  execSync(cmd, { stdio: "inherit", env });
}

const env = { ...process.env };

if (!env.DATABASE_URL) {
  env.DATABASE_URL = env.POSTGRES_PRISMA_URL || env.POSTGRES_URL || "";
}

if (!env.DIRECT_URL) {
  env.DIRECT_URL =
    env.DATABASE_URL_UNPOOLED ||
    env.POSTGRES_URL_NON_POOLING ||
    env.DATABASE_URL ||
    "";
}

if (env.DATABASE_URL) {
  try {
    const parsed = new URL(env.DATABASE_URL);
    if (parsed.hostname.includes("-pooler") && !parsed.searchParams.has("pgbouncer")) {
      parsed.searchParams.set("pgbouncer", "true");
      env.DATABASE_URL = parsed.toString();
    }
  } catch {
    // Preserve custom URL syntax if unparseable
  }
}

if (env.DATABASE_URL && env.DIRECT_URL) {
  console.log("[vercel-build] Running Prisma migrations (`prisma migrate deploy`)...");
  run("npx prisma migrate deploy", env);
} else {
  console.warn(
    "[vercel-build] DATABASE_URL or DIRECT_URL not set yet — skipping `prisma migrate deploy`.",
  );
}

console.log("[vercel-build] Generating Prisma Client...");
run("npx prisma generate", env);

if (env.DATABASE_URL) {
  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient({
    datasources: { db: { url: env.DATABASE_URL } },
  });
  try {
    const [existingAdminCount, existingPlanCount, existingFeatureCount, existingPageCount] =
      await Promise.all([
        prisma.adminUser.count(),
        prisma.pricingPlan.count(),
        prisma.feature.count(),
        prisma.websitePage.count(),
      ]);

    const existingCatalogCount = existingPlanCount + existingFeatureCount + existingPageCount;
    const hasSeedEmail = Boolean(env.ADMIN_SEED_EMAIL?.trim());
    const seedPasswordLen = env.ADMIN_SEED_PASSWORD?.trim().length ?? 0;

    if (existingAdminCount === 0) {
      if (hasSeedEmail && seedPasswordLen >= 8) {
        console.log("[vercel-build] Empty admin & catalog detected — running initial seed...");
        run("npx tsx prisma/seed.ts", env);
      } else {
        console.warn(
          `[vercel-build] ADMIN_SEED_EMAIL set=${hasSeedEmail}, ADMIN_SEED_PASSWORD len>=8=${seedPasswordLen >= 8} — skipping admin user seed.`,
        );
        if (existingCatalogCount === 0) {
          console.log("[vercel-build] Empty CMS/pricing catalog detected — running catalog-only seed...");
          run("npx tsx prisma/seed.ts --catalog-only", env);
        }
      }
    } else if (existingCatalogCount === 0) {
      console.log(
        "[vercel-build] Existing admin user preserved; empty CMS/pricing catalog detected — running non-destructive catalog-only seed...",
      );
      run("npx tsx prisma/seed.ts --catalog-only", env);
    } else {
      console.log(
        "[vercel-build] Existing admin and CMS/pricing data detected — skipping automatic seed to preserve existing records.",
      );
    }
  } finally {
    await prisma.$disconnect();
  }
}

console.log("[vercel-build] Building Next.js production application...");
run("npx next build", env);

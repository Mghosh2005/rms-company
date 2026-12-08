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

if (
  env.DATABASE_URL &&
  env.ADMIN_SEED_EMAIL?.trim() &&
  env.ADMIN_SEED_PASSWORD?.trim() &&
  env.ADMIN_SEED_PASSWORD.trim().length >= 12
) {
  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient({
    datasources: { db: { url: env.DATABASE_URL } },
  });
  try {
    const existingAdminCount = await prisma.adminUser.count();
    if (existingAdminCount === 0) {
      console.log("[vercel-build] Empty database detected — running initial seed...");
      run("npx tsx prisma/seed.ts", env);
    } else {
      console.log(
        "[vercel-build] Existing database data detected — skipping automatic seed to preserve existing records.",
      );
    }
  } finally {
    await prisma.$disconnect();
  }
}

console.log("[vercel-build] Building Next.js production application...");
run("npx next build", env);

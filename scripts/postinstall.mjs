import { execSync } from "node:child_process";

const env = { ...process.env };

if (!env.DATABASE_URL) {
  env.DATABASE_URL =
    env.POSTGRES_PRISMA_URL ||
    env.POSTGRES_URL ||
    "postgresql://placeholder:placeholder@localhost:5432/placeholder";
}

if (!env.DIRECT_URL) {
  env.DIRECT_URL =
    env.DATABASE_URL_UNPOOLED ||
    env.POSTGRES_URL_NON_POOLING ||
    env.DATABASE_URL;
}

execSync("npx prisma generate", { stdio: "inherit", env });

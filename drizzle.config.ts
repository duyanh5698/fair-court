import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// Pick up DATABASE_URL from .env.local like Next.js does (already-set variables win)
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});

import { defineConfig } from "prisma/config";

// Prisma 7 no longer reads .env files by itself. Real environment variables win.
for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    // The file is optional.
  }
}

const url = process.env.DATABASE_URL;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Left out when unset, so `prisma generate` still works in builds without a database.
  ...(url ? { datasource: { url } } : {}),
});

import { defineConfig } from "prisma/config";

try {
  process.loadEnvFile?.();
} catch {
  // Pas de fichier .env en production (Vercel injecte process.env directement)
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url:
      process.env.DATABASE_URL ||
      "postgresql://postgres:postgres@localhost:5432/postgres",
  },
});

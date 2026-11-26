import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // الأوامر (migrate) تستخدم الاتصال المباشر؛ الموقع نفسه يستخدم الاتصال المُجمّع (pooled) في src/lib/db.ts
    url: process.env["DIRECT_URL"] ?? process.env["DATABASE_URL"],
  },
});

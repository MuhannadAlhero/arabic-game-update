import { config } from "dotenv";
import path from "node:path";
import { defineConfig } from "vitest/config";

// نقرأ .env عشان نلقى روابط فرع test في Neon
config({ quiet: true });

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: {
    environment: "node",
    globalSetup: ["tests/global-setup.ts"],
    // الاختبارات تشتغل على فرع test بس، مو dev ولا الإنتاج
    env: {
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? "",
      DIRECT_URL: process.env.TEST_DIRECT_URL ?? "",
    },
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 120_000,
  },
});

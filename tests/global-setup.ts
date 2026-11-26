import { execSync } from "node:child_process";
import { config } from "dotenv";
import { Client } from "pg";

// قاعدة الاختبار (فرع test في Neon): تنمسح وتنبني من الصفر وتتعبى ببيانات ثابتة قبل كل تشغيل.
export default async function setup() {
  config({ quiet: true });
  const url = process.env.TEST_DATABASE_URL;
  const direct = process.env.TEST_DIRECT_URL;
  if (!url || !direct) throw new Error("TEST_DATABASE_URL و TEST_DIRECT_URL لازم يكونون في .env (فرع test في Neon)");
  // حماية: ما نمسح أبداً قاعدة التطوير أو الإنتاج بالغلط
  if (url === process.env.DATABASE_URL || direct === process.env.DIRECT_URL) {
    throw new Error("رابط الاختبار نفس رابط التطوير — رفضت أمسح البيانات");
  }

  const client = new Client({ connectionString: direct });
  await client.connect();
  await client.query("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
  await client.end();

  const env = { ...process.env, DATABASE_URL: url, DIRECT_URL: direct };
  execSync("npx prisma migrate deploy", { env, stdio: "pipe" });
  execSync("npx tsx tests/fixtures/demo-seed.ts", { env, stdio: "pipe" });
}

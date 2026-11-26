import { execSync } from "node:child_process";
import { rmSync } from "node:fs";

// قاعدة اختبار منفصلة (test.db): تنحذف وتنبني من الصفر وتتعبى بالبيانات التجريبية قبل الاختبارات.
// ما تلمس قاعدة التطوير dev.db أبداً.
export default function setup() {
  const env = { ...process.env, DATABASE_URL: "file:./test.db" };
  for (const f of ["test.db", "test.db-journal"]) rmSync(f, { force: true });
  execSync("npx prisma migrate deploy", { env, stdio: "ignore" });
  execSync("npx prisma db seed", { env, stdio: "ignore" });
}

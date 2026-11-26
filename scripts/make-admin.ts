// يعطي حساب صلاحية الأدمن. الاستخدام: npm run make-admin -- you@example.com
import "dotenv/config";
import { prisma } from "../src/lib/db";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("اكتب الإيميل: npm run make-admin -- you@example.com");
  process.exit(1);
}
prisma.user
  .update({ where: { email }, data: { role: "ADMIN" } })
  .then((u) => console.log(`✓ ${u.name} (${u.email}) صار أدمن`))
  .catch(() => {
    console.error(`ما لقيت حساب بالإيميل ${email}. سجّل في الموقع أول.`);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

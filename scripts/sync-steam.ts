// يسحب آخر الإعلانات الرسمية لكل الألعاب من Steam ويحفظها في قاعدة البيانات.
// الاستخدام: npm run sync:steam
import "dotenv/config";
import { prisma } from "../src/lib/db";
import { syncAllSteamGames } from "../src/lib/steam";

syncAllSteamGames({ log: console.log })
  .then((t) => {
    console.log(`\nخلصنا: ${t.created} تحديث جديد، ${t.updated} محدّث${t.failed ? `، ${t.failed} لعبة فشلت` : ""}`);
    if (t.failed) process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

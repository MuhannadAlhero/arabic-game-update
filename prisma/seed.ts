// بيانات تجريبية فقط — كل التحديثات هنا مكتوبة للتوضيح وليست أخباراً حقيقية.
// تنحذف وتنستبدل ببيانات Steam الحقيقية في المرحلة الثانية.
import "dotenv/config";
import { prisma } from "../src/lib/db";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const at = (offsetMs: number) => new Date(Date.now() + offsetMs);

const games = [
  { slug: "counter-strike-2", name: "Counter-Strike 2", aliases: "cs2,csgo,كاونتر", steamAppId: 730, genre: "تصويب", cover: "amber" },
  { slug: "baldurs-gate-3", name: "Baldur's Gate 3", aliases: "bg3,بالدرز", steamAppId: 1086940, genre: "تقمص أدوار", cover: "red" },
  { slug: "dota-2", name: "Dota 2", aliases: "dota,دوتا", steamAppId: 570, genre: "MOBA", cover: "rose" },
  { slug: "rust", name: "Rust", aliases: "راست", steamAppId: 252490, genre: "نجاة", cover: "emerald" },
  { slug: "apex-legends", name: "Apex Legends", aliases: "apex,ابكس", steamAppId: 1172470, genre: "باتل رويال", cover: "purple" },
  { slug: "cyberpunk-2077", name: "Cyberpunk 2077", aliases: "cyberpunk,سايبربنك", steamAppId: 1091500, genre: "أكشن", cover: "yellow" },
  { slug: "fortnite", name: "Fortnite", aliases: "فورتنايت", steamAppId: null, genre: "باتل رويال", cover: "blue" },
  { slug: "valorant", name: "Valorant", aliases: "فالورانت", steamAppId: null, genre: "تصويب", cover: "crimson" },
];

type U = {
  game: string; title: string; summaryAr: string | null; status: string;
  source: "STEAM" | "MANUAL"; size: "MAJOR" | "MINOR" | "PATCH"; category: string; at: number; upcoming?: boolean;
};

const updates: U[] = [
  { game: "cyberpunk-2077", title: "تحديث 2.x التجريبي — وضع تصوير جديد", summaryAr: "- **وضع التصوير:** أدوات جديدة.\n- **الأداء:** تحسينات على الأجهزة المتوسطة.\n- **إصلاحات:** حل مشاكل في المهمات.", status: "REVIEWED", category: "GENERAL", source: "STEAM", size: "MAJOR", at: -3 * HOUR },
  { game: "counter-strike-2", title: "تعديلات على الأسلحة والخرائط", summaryAr: "- **الأسلحة:** تقليل دقة سلاح أثناء الحركة.\n- **الخرائط:** تعديل مداخل خريطة.\n- **السيرفرات:** تحسين الاستقرار.", status: "REVIEWED", category: "BALANCE", source: "STEAM", size: "MINOR", at: -5 * HOUR },
  { game: "baldurs-gate-3", title: "باتش إصلاحات", summaryAr: "- إصلاح مشاكل الحفظ.\n- تحسين أداء الفصل الثالث.", status: "AI_DRAFT", category: "PATCH", source: "STEAM", size: "PATCH", at: -1 * DAY },
  { game: "fortnite", title: "بداية موسم جديد", summaryAr: "- خريطة معدّلة.\n- باتل باس جديد.\n- أسلحة جديدة.", status: "REVIEWED", category: "SEASON", source: "MANUAL", size: "MAJOR", at: -1 * DAY - 4 * HOUR },
  { game: "rust", title: "التحديث الشهري", summaryAr: null, status: "NONE", category: "GENERAL", source: "STEAM", size: "MAJOR", at: -2 * DAY },
  { game: "apex-legends", title: "توازن الشخصيات", summaryAr: "- تعديل قدرات ٣ شخصيات.\n- تغييرات على الأسلحة.", status: "AI_DRAFT", category: "BALANCE", source: "STEAM", size: "MINOR", at: -3 * DAY },
  { game: "dota-2", title: "باتش توازن كبير", summaryAr: "- تعديل عشرات الأبطال.\n- تغييرات على الخريطة.", status: "REVIEWED", category: "BALANCE", source: "STEAM", size: "MAJOR", at: -4 * DAY },
  { game: "counter-strike-2", title: "إصلاحات أداء", summaryAr: "- تحسين عدد الإطارات.\n- إصلاح تقطيع الصوت.", status: "REVIEWED", category: "PATCH", source: "STEAM", size: "PATCH", at: -8 * DAY },
  { game: "valorant", title: "باتش الشخصيات", summaryAr: "- تعديل شخصيتين.\n- إصلاحات.", status: "REVIEWED", category: "BALANCE", source: "MANUAL", size: "MINOR", at: -6 * DAY },
  { game: "baldurs-gate-3", title: "دعم المودات", summaryAr: null, status: "NONE", category: "GENERAL", source: "STEAM", size: "MINOR", at: -10 * DAY },
  { game: "rust", title: "إصلاح سريع", summaryAr: "- إصلاح مشكلة اتصال.", status: "AI_DRAFT", category: "PATCH", source: "STEAM", size: "PATCH", at: -12 * DAY },
  { game: "counter-strike-2", title: "تحديث صغير", summaryAr: "- إصلاحات متفرقة.", status: "REVIEWED", category: "PATCH", source: "STEAM", size: "PATCH", at: -16 * DAY },
  { game: "cyberpunk-2077", title: "إصلاحات متفرقة", summaryAr: "- إصلاح مشاكل الإضاءة.", status: "REVIEWED", category: "PATCH", source: "STEAM", size: "PATCH", at: -20 * DAY },
  { game: "dota-2", title: "تحديث فعالية", summaryAr: "- فعالية محدودة بجوائز.", status: "REVIEWED", category: "EVENT", source: "STEAM", size: "MINOR", at: -14 * DAY },
  { game: "apex-legends", title: "إصلاحات سيرفرات", summaryAr: "- تحسين الاتصال.", status: "REVIEWED", category: "PATCH", source: "STEAM", size: "PATCH", at: -9 * DAY },
  { game: "fortnite", title: "تحديث منتصف الموسم", summaryAr: "- أحداث جديدة.", status: "REVIEWED", category: "EVENT", source: "MANUAL", size: "MINOR", at: -15 * DAY },
  // قادمة
  { game: "counter-strike-2", title: "عملية جديدة (مُعلن عنها)", summaryAr: "- مهمات جديدة.\n- جوائز.", status: "REVIEWED", category: "EXPANSION", source: "MANUAL", size: "MAJOR", at: 9 * DAY, upcoming: true },
  { game: "valorant", title: "الفصل الجديد", summaryAr: "- شخصية جديدة.\n- خريطة جديدة.", status: "REVIEWED", category: "SEASON", source: "MANUAL", size: "MAJOR", at: 20 * DAY, upcoming: true },
  { game: "fortnite", title: "حدث نهاية الموسم", summaryAr: "- حدث مباشر داخل اللعبة.", status: "REVIEWED", category: "EVENT", source: "MANUAL", size: "MAJOR", at: 5 * DAY, upcoming: true },
  { game: "dota-2", title: "فعالية الشتاء", summaryAr: "- فعالية موسمية بجوائز.", status: "REVIEWED", category: "EVENT", source: "MANUAL", size: "MINOR", at: 18 * HOUR, upcoming: true },
  // قادم لكن تاريخه فات — لازم يظهر في "آخر التحديثات" مو في "القادمة"
  { game: "apex-legends", title: "موسم جديد (كان قادماً)", summaryAr: "- بداية الموسم.", status: "REVIEWED", category: "SEASON", source: "MANUAL", size: "MAJOR", at: -6 * HOUR, upcoming: true },
];

const originalText = (title: string) =>
  `[ SAMPLE PATCH NOTES — DEMO DATA ]\n${title}\n\n[ GAMEPLAY ]\n- Example change one.\n- Example change two.\n\n[ FIXES ]\n- Fixed several reported issues.`;

export async function seed() {
  await prisma.comment.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.update.deleteMany();
  await prisma.user.deleteMany();
  await prisma.game.deleteMany();

  const bySlug: Record<string, string> = {};
  for (const g of games) bySlug[g.slug] = (await prisma.game.create({ data: g })).id;

  const created = [];
  for (const u of updates) {
    created.push(
      await prisma.update.create({
        data: {
          gameId: bySlug[u.game], title: u.title, summaryAr: u.summaryAr, summaryStatus: u.status,
          originalText: originalText(u.title), source: u.source, size: u.size, category: u.category,
          publishedAt: at(u.at), isUpcoming: u.upcoming ?? false,
        },
      }),
    );
  }

  // المستخدمين تجريبيين وما يقدرون يسجلون دخول (الحسابات في المرحلة ٣)
  const fahad = await prisma.user.create({ data: { name: "فهد", email: "fahad@example.test", passwordHash: "!", role: "USER" } });
  const noura = await prisma.user.create({ data: { name: "نورة", email: "noura@example.test", passwordHash: "!", role: "USER" } });
  const cs = created[1];
  const comments = [
    { updateId: cs.id, userId: fahad.id, body: "أخيراً عدّلوا السلاح، كان مزعج جداً" },
    { updateId: cs.id, userId: noura.id, body: "أحد جرّب الخريطة بعد التعديل؟" },
    { updateId: cs.id, userId: fahad.id, body: "السيرفرات صارت أحسن عندي" },
    { updateId: created[0].id, userId: noura.id, body: "وضع التصوير رهيب" },
    { updateId: created[3].id, userId: fahad.id, body: "الخريطة الجديدة حلوة" },
    { updateId: created[6].id, userId: noura.id, body: "باتش ضخم، يبي له وقت" },
  ];
  for (const c of comments) await prisma.comment.create({ data: c });
}

// تشغيل مباشر عبر `npx prisma db seed`
if (process.argv[1]?.replace(/\\/g, "/").endsWith("prisma/seed.ts")) {
  seed()
    .then(() => console.log("✓ تمت تعبئة البيانات التجريبية"))
    .finally(() => prisma.$disconnect());
}

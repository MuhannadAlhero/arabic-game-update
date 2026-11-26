// الألعاب اللي يتابعها الموقع. التحديثات نفسها تنسحب من Steam بالأمر: npm run sync:steam
// تقدر تضيف ألعاب ثانية من لوحة التحكم بعدين.
import "dotenv/config";
import { prisma } from "../src/lib/db";

export const GAMES = [
  { slug: "counter-strike-2", name: "Counter-Strike 2", steamAppId: 730, genre: "تصويب", aliases: "cs2,csgo,cs,كاونتر,كاونتر سترايك", cover: "amber" },
  { slug: "dota-2", name: "Dota 2", steamAppId: 570, genre: "MOBA", aliases: "dota,دوتا", cover: "rose" },
  { slug: "apex-legends", name: "Apex Legends", steamAppId: 1172470, genre: "باتل رويال", aliases: "apex,ابكس,ايبكس", cover: "red" },
  { slug: "pubg", name: "PUBG: Battlegrounds", steamAppId: 578080, genre: "باتل رويال", aliases: "pubg,ببجي,بوبجي", cover: "yellow" },
  { slug: "call-of-duty", name: "Call of Duty", steamAppId: 1938090, genre: "تصويب", aliases: "cod,warzone,كود,كول اوف ديوتي,وارزون", cover: "emerald" },
  { slug: "marvel-rivals", name: "Marvel Rivals", steamAppId: 2767030, genre: "تصويب أبطال", aliases: "rivals,مارفل,مارفل رايفلز", cover: "crimson" },
  { slug: "helldivers-2", name: "Helldivers 2", steamAppId: 553850, genre: "أكشن تعاوني", aliases: "helldivers,هيلدايفرز", cover: "yellow" },
  { slug: "rust", name: "Rust", steamAppId: 252490, genre: "نجاة", aliases: "راست", cover: "emerald" },
  { slug: "palworld", name: "Palworld", steamAppId: 1623730, genre: "نجاة", aliases: "بالورلد", cover: "blue" },
  { slug: "path-of-exile-2", name: "Path of Exile 2", steamAppId: 2694490, genre: "تقمص أدوار", aliases: "poe2,poe,باث اوف اكزايل", cover: "slate" },
  { slug: "elden-ring", name: "Elden Ring", steamAppId: 1245620, genre: "تقمص أدوار", aliases: "elden,الدن رينق,إلدن رينغ", cover: "amber" },
  { slug: "baldurs-gate-3", name: "Baldur's Gate 3", steamAppId: 1086940, genre: "تقمص أدوار", aliases: "bg3,بالدرز,بلدرز قيت", cover: "red" },
  { slug: "cyberpunk-2077", name: "Cyberpunk 2077", steamAppId: 1091500, genre: "أكشن", aliases: "cyberpunk,سايبربنك", cover: "yellow" },
  { slug: "gta-v", name: "Grand Theft Auto V", steamAppId: 271590, genre: "عالم مفتوح", aliases: "gta,gta5,gtav,قراند,جي تي اي", cover: "purple" },
];

async function main() {
  // آمن على أي قاعدة بيانات (حتى الإنتاج): يضيف الألعاب الناقصة ويحدّث بياناتها، وما يحذف أي شي
  for (const g of GAMES) {
    await prisma.game.upsert({ where: { slug: g.slug }, update: g, create: g });
  }
  console.log(`✓ ${GAMES.length} لعبة جاهزة. شغّل الحين: npm run sync:steam`);
}

main().finally(() => prisma.$disconnect());

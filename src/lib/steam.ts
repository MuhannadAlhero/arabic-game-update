import { firstImage, parseBBCode } from "@/lib/bbcode";
import { prisma } from "@/lib/db";

// واجهة Steam العامة للأخبار — ما تحتاج مفتاح
const NEWS_API = "https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/";
// الإعلانات الرسمية من مطوّر اللعبة فقط (Steam يخلط معها مقالات مواقع أخبار خارجية)
const OFFICIAL_FEED = "steam_community_announcements";

export type SteamNewsItem = {
  gid: string;
  title: string;
  url: string;
  contents: string;
  feedname: string;
  date: number; // ثواني منذ 1970
  tags?: string[];
};

type FetchOpts = { fetchImpl?: typeof fetch; count?: number };

export async function fetchSteamNews(appId: number, { fetchImpl = fetch, count = 10 }: FetchOpts = {}): Promise<SteamNewsItem[]> {
  const url = `${NEWS_API}?appid=${appId}&count=${count}&maxlength=0&feeds=${OFFICIAL_FEED}&format=json`;
  const res = await fetchImpl(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Steam news request for app ${appId} failed: HTTP ${res.status}`);
  const json = (await res.json()) as { appnews?: { newsitems?: SteamNewsItem[] } };
  return (json.appnews?.newsitems ?? []).filter((n) => n.feedname === OFFICIAL_FEED);
}

type Classified = { category: string; size: string };

/** تصنيف تلقائي من العنوان والوسوم وطول الإعلان */
export function classifyUpdate(item: Pick<SteamNewsItem, "title" | "contents" | "tags">): Classified {
  const t = item.title.toLowerCase();
  const tags = item.tags ?? [];
  let category = "GENERAL";
  if (/\b(dlc|expansion)\b/.test(t)) category = "EXPANSION";
  else if (/\b(season|operation|chapter|battle ?pass)\b|\bact \d/.test(t)) category = "SEASON";
  else if (/\b(event|tournament|festival|halloween|winter|anniversary|holiday)\b/.test(t)) category = "EVENT";
  else if (/\b(balance|nerfs?|buffs?)\b/.test(t)) category = "BALANCE";
  else if (tags.includes("patchnotes") || /\b(patch|hotfix|fix(es)?|update)\b/.test(t)) category = "PATCH";

  const images = (item.contents.match(/\[img/gi) ?? []).length;
  const len = item.contents.length;
  let size = "MINOR";
  if (category === "SEASON" || category === "EXPANSION" || len > 6000 || images >= 3) size = "MAJOR";
  else if (category === "PATCH" && len < 3000) size = "PATCH";
  return { category, size };
}

const safeUrl = (u: string) => (/^https?:\/\//i.test(u) ? u : null);

export function toUpdateData(item: SteamNewsItem, gameId: string) {
  const { category, size } = classifyUpdate(item);
  return {
    gameId,
    externalId: `steam:${item.gid}`,
    source: "STEAM",
    title: item.title.trim(),
    originalText: item.contents,
    sourceUrl: safeUrl(item.url),
    imageUrl: firstImage(parseBBCode(item.contents)),
    publishedAt: new Date(item.date * 1000),
    isUpcoming: false,
    category,
    size,
  };
}

/**
 * يسحب آخر إعلانات لعبة من Steam ويحفظها. التحديثات الموجودة تتحدّث (لو عدّلها المطوّر)
 * بدون ما نلمس الملخص العربي أو حالته اللي كتبها الأدمن.
 */
export async function syncSteamGame(game: { id: string; steamAppId: number | null }, opts: FetchOpts = {}) {
  if (!game.steamAppId) return { created: 0, updated: 0 };
  const items = await fetchSteamNews(game.steamAppId, opts);
  let created = 0;
  let updated = 0;
  for (const item of items) {
    const data = toUpdateData(item, game.id);
    const existing = await prisma.update.findUnique({ where: { externalId: data.externalId }, select: { id: true } });
    if (existing) {
      // نحدّث نص الإعلان فقط؛ التصنيف والحجم والملخص ممكن الأدمن عدّلها فما نلمسها
      const { title, originalText, sourceUrl, imageUrl, publishedAt } = data;
      await prisma.update.update({ where: { id: existing.id }, data: { title, originalText, sourceUrl, imageUrl, publishedAt } });
      updated++;
    } else {
      await prisma.update.create({ data });
      created++;
    }
  }
  return { created, updated };
}

/** يسحب كل الألعاب اللي لها رقم Steam، وحدة وحدة عشان ما نضغط على Steam */
export async function syncAllSteamGames(opts: FetchOpts & { log?: (msg: string) => void } = {}) {
  const log = opts.log ?? (() => {});
  const games = await prisma.game.findMany({ where: { steamAppId: { not: null } }, orderBy: { name: "asc" } });
  const totals = { created: 0, updated: 0, failed: 0 };
  for (const g of games) {
    try {
      const r = await syncSteamGame(g, opts);
      totals.created += r.created;
      totals.updated += r.updated;
      log(`✓ ${g.name}: ${r.created} جديد، ${r.updated} محدّث`);
    } catch (e) {
      totals.failed++;
      log(`✗ ${g.name}: ${(e as Error).message}`);
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  return totals;
}

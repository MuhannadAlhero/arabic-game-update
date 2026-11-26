// التحقق من نماذج لوحة التحكم. دوال صافية (بدون قاعدة بيانات) عشان نختبرها بسهولة.
import { COVER_KEYS } from "@/lib/covers";

export type Raw = Record<string, string | undefined>;
type Errors<K extends string> = Partial<Record<K, string>>;
export type Parsed<T, K extends string> = { ok: true; data: T } | { ok: false; errors: Errors<K> };

export const CATEGORIES = ["SEASON", "BALANCE", "PATCH", "EXPANSION", "EVENT", "GENERAL"] as const;
export const SIZES = ["MAJOR", "MINOR", "PATCH"] as const;

const get = (raw: Raw, k: string) => (raw[k] ?? "").trim();

/** رابط http(s) أو null لو فاضي؛ undefined = رابط غير صالح */
function optionalUrl(v: string): string | null | undefined {
  if (!v) return null;
  return /^https?:\/\/\S+$/i.test(v) && v.length <= 2000 ? v : undefined;
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/**
 * يحوّل قيمة <input type="datetime-local"> (وقت المتصفح المحلي) لتاريخ UTC.
 * tzOffsetMinutes = new Date().getTimezoneOffset() من المتصفح (الرياض = -180).
 */
export function parseLocalDateTime(value: string, tzOffsetMinutes: number): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const wall = new Date(Date.UTC(y, mo - 1, d, h, mi));
  // نتأكد إن التاريخ حقيقي (مثلاً 2026-02-31 يرجع مارس)
  if (wall.getUTCFullYear() !== y || wall.getUTCMonth() !== mo - 1 || wall.getUTCDate() !== d || wall.getUTCHours() !== h || wall.getUTCMinutes() !== mi) {
    return null;
  }
  return new Date(wall.getTime() + tzOffsetMinutes * 60_000);
}

export type GameData = {
  name: string;
  slug: string;
  steamAppId: number | null;
  genre: string;
  aliases: string;
  cover: string;
  imageUrl: string | null;
};
type GameKey = keyof GameData;

export function parseGameInput(raw: Raw): Parsed<GameData, GameKey> {
  const errors: Errors<GameKey> = {};
  const name = get(raw, "name");
  if (name.length < 2 || name.length > 60) errors.name = "الاسم لازم يكون بين ٢ و ٦٠ حرف";

  const slug = get(raw, "slug").toLowerCase() || slugify(name);
  if (!slug) errors.slug = "اكتب رابط إنجليزي للعبة (مثل valorant)";
  else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 60) errors.slug = "الرابط حروف إنجليزية صغيرة وأرقام وشرطات بس";

  const appRaw = get(raw, "steamAppId");
  let steamAppId: number | null = null;
  if (appRaw) {
    if (/^\d{1,10}$/.test(appRaw)) steamAppId = Number(appRaw);
    else errors.steamAppId = "رقم Steam لازم يكون أرقام بس";
  }

  const genre = get(raw, "genre");
  if (!genre || genre.length > 30) errors.genre = "اكتب نوع اللعبة (حد ٣٠ حرف)";

  const aliases = get(raw, "aliases").slice(0, 300);
  const coverRaw = get(raw, "cover");
  const cover = (COVER_KEYS as readonly string[]).includes(coverRaw) ? coverRaw : "slate";

  const imageUrl = optionalUrl(get(raw, "imageUrl"));
  if (imageUrl === undefined) errors.imageUrl = "رابط الصورة لازم يبدأ بـ https://";

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: { name, slug, steamAppId, genre, aliases, cover, imageUrl: imageUrl ?? null } };
}

export type UpdateData = {
  gameId: string;
  title: string;
  publishedAt: Date;
  isUpcoming: boolean;
  category: string;
  size: string;
  summaryAr: string | null;
  summaryStatus: "REVIEWED" | "NONE";
  originalText: string;
  sourceUrl: string | null;
  imageUrl: string | null;
};
type UpdateKey = keyof UpdateData;

/**
 * opts.keepDate: تاريخ التحديث الحالي وقت التعديل. لو ما تغيّر التاريخ، ما نطلب إنه بالمستقبل
 * (عشان تقدر تعدّل تحديث قادم فات موعده بدون ما تغيّر تاريخه).
 */
export function parseUpdateInput(raw: Raw, now: Date = new Date(), opts: { keepDate?: Date } = {}): Parsed<UpdateData, UpdateKey> {
  const errors: Errors<UpdateKey> = {};
  const gameId = get(raw, "gameId");
  if (!gameId) errors.gameId = "اختر اللعبة";

  const title = get(raw, "title");
  if (title.length < 2 || title.length > 200) errors.title = "العنوان لازم يكون بين ٢ و ٢٠٠ حرف";

  const tz = Number.parseInt(get(raw, "tzOffset") || "0", 10);
  const offset = Number.isFinite(tz) && Math.abs(tz) <= 840 ? tz : 0;
  const isUpcoming = ["on", "true", "1"].includes(get(raw, "isUpcoming"));
  const publishedAt = parseLocalDateTime(get(raw, "publishedAt"), offset);
  if (!publishedAt) errors.publishedAt = "اختر تاريخ ووقت صحيح";
  else {
    const sameMinute = (a: Date, b: Date) => Math.floor(a.getTime() / 60_000) === Math.floor(b.getTime() / 60_000);
    const unchanged = opts.keepDate && sameMinute(publishedAt, opts.keepDate);
    if (isUpcoming && publishedAt <= now && !unchanged) errors.publishedAt = "التحديث القادم لازم موعده في المستقبل";
  }

  const category = get(raw, "category");
  if (!(CATEGORIES as readonly string[]).includes(category)) errors.category = "اختر تصنيف";
  const size = get(raw, "size");
  if (!(SIZES as readonly string[]).includes(size)) errors.size = "اختر الحجم";

  const summary = get(raw, "summaryAr");
  if (summary.length > 5000) errors.summaryAr = "الملخص أطول من ٥٠٠٠ حرف";
  const originalText = (raw.originalText ?? "").trim();
  if (originalText.length > 50_000) errors.originalText = "التفاصيل طويلة جداً";

  const sourceUrl = optionalUrl(get(raw, "sourceUrl"));
  if (sourceUrl === undefined) errors.sourceUrl = "رابط المصدر لازم يبدأ بـ https://";
  const imageUrl = optionalUrl(get(raw, "imageUrl"));
  if (imageUrl === undefined) errors.imageUrl = "رابط الصورة لازم يبدأ بـ https://";

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    data: {
      gameId,
      title,
      publishedAt: publishedAt!,
      isUpcoming,
      category,
      size,
      summaryAr: summary || null,
      summaryStatus: summary ? "REVIEWED" : "NONE",
      originalText,
      sourceUrl: sourceUrl ?? null,
      imageUrl: imageUrl ?? null,
    },
  };
}

export type SteamEditData = { summaryAr: string | null; summaryStatus: "REVIEWED" | "NONE"; category: string; size: string };

/** تعديل تحديث Steam: الملخص والتصنيف والحجم بس (العنوان والنص الرسمي من Steam ما نتحقق منها) */
export function parseSteamEditInput(raw: Raw): Parsed<SteamEditData, keyof SteamEditData> {
  const errors: Errors<keyof SteamEditData> = {};
  const summary = get(raw, "summaryAr");
  if (summary.length > 5000) errors.summaryAr = "الملخص أطول من ٥٠٠٠ حرف";
  const category = get(raw, "category");
  if (!(CATEGORIES as readonly string[]).includes(category)) errors.category = "اختر تصنيف";
  const size = get(raw, "size");
  if (!(SIZES as readonly string[]).includes(size)) errors.size = "اختر الحجم";
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: { summaryAr: summary || null, summaryStatus: summary ? "REVIEWED" : "NONE", category, size } };
}

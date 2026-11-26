import { describe, expect, it } from "vitest";
import { parseGameInput, parseLocalDateTime, parseSteamEditInput, parseUpdateInput, slugify } from "@/lib/admin/validate";

const now = new Date("2026-11-26T12:00:00Z");

describe("slugify", () => {
  it("يحوّل الاسم الإنجليزي لرابط", () => {
    expect(slugify("Marvel Rivals: Season 2!")).toBe("marvel-rivals-season-2");
    expect(slugify("  Baldur's   Gate 3 ")).toBe("baldurs-gate-3");
  });
  it("الاسم العربي بالكامل يرجع فاضي (الأدمن يكتب الرابط بنفسه)", () => {
    expect(slugify("فورتنايت")).toBe("");
  });
});

describe("parseLocalDateTime", () => {
  it("يحوّل وقت المتصفح المحلي لـ UTC حسب فرق التوقيت", () => {
    // الرياض = UTC+3، والمتصفح يرجّع getTimezoneOffset() = -180
    expect(parseLocalDateTime("2026-12-01T18:00", -180)?.toISOString()).toBe("2026-12-01T15:00:00.000Z");
    expect(parseLocalDateTime("2026-12-01T18:00", 0)?.toISOString()).toBe("2026-12-01T18:00:00.000Z");
  });
  it("يرفض التواريخ الغلط", () => {
    expect(parseLocalDateTime("", -180)).toBeNull();
    expect(parseLocalDateTime("2026-13-45T99:00", -180)).toBeNull();
    expect(parseLocalDateTime("hello", 0)).toBeNull();
  });
});

describe("parseGameInput", () => {
  it("يقبل لعبة Steam ويطلّع الرابط من الاسم", () => {
    const r = parseGameInput({ name: "Deadlock", slug: "", steamAppId: "1422450", genre: "MOBA", aliases: "ديدلوك", cover: "purple", imageUrl: "" });
    expect(r).toEqual({
      ok: true,
      data: { name: "Deadlock", slug: "deadlock", steamAppId: 1422450, genre: "MOBA", aliases: "ديدلوك", cover: "purple", imageUrl: null },
    });
  });
  it("يقبل لعبة مو على Steam بصورة يدوية", () => {
    const r = parseGameInput({ name: "Valorant", slug: "valorant", steamAppId: "", genre: "تصويب", aliases: "", cover: "nope", imageUrl: "https://img.test/v.jpg" });
    expect(r).toMatchObject({ ok: true, data: { steamAppId: null, cover: "slate", imageUrl: "https://img.test/v.jpg" } });
  });
  it("يرفض البيانات الغلط", () => {
    const r = parseGameInput({ name: "x", slug: "Bad Slug!", steamAppId: "12ab", genre: "", aliases: "", cover: "", imageUrl: "javascript:alert(1)" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["genre", "imageUrl", "name", "slug", "steamAppId"]);
  });
  it("اسم عربي بدون رابط = لازم يكتب الرابط", () => {
    const r = parseGameInput({ name: "لعبة عربية", slug: "", steamAppId: "", genre: "أكشن", aliases: "", cover: "", imageUrl: "" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.slug).toBeTruthy();
  });
});

describe("parseUpdateInput", () => {
  const base = {
    gameId: "g1",
    title: "موسم جديد",
    publishedAt: "2026-12-01T18:00",
    tzOffset: "-180",
    isUpcoming: "on",
    category: "SEASON",
    size: "MAJOR",
    summaryAr: "- **الخريطة:** جديدة",
    originalText: "",
    sourceUrl: "https://x.test/news",
    imageUrl: "",
  };

  it("يقبل تحديث قادم صحيح، والملخص المكتوب يصير \"تمت المراجعة\"", () => {
    const r = parseUpdateInput(base, now);
    expect(r).toEqual({
      ok: true,
      data: {
        gameId: "g1",
        title: "موسم جديد",
        publishedAt: new Date("2026-12-01T15:00:00Z"),
        isUpcoming: true,
        category: "SEASON",
        size: "MAJOR",
        summaryAr: "- **الخريطة:** جديدة",
        summaryStatus: "REVIEWED",
        originalText: "",
        sourceUrl: "https://x.test/news",
        imageUrl: null,
      },
    });
  });
  it("الملخص الفاضي = بدون ملخص", () => {
    const r = parseUpdateInput({ ...base, summaryAr: "   " }, now);
    expect(r).toMatchObject({ ok: true, data: { summaryAr: null, summaryStatus: "NONE" } });
  });
  it("التحديث القادم لازم موعده بالمستقبل", () => {
    const r = parseUpdateInput({ ...base, publishedAt: "2026-11-20T10:00" }, now);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.publishedAt).toBeTruthy();
  });
  it("يرفض تصنيف أو حجم غير معروف، وعنوان فاضي، وروابط خطيرة", () => {
    const r = parseUpdateInput({ ...base, title: " ", category: "X", size: "Y", sourceUrl: "javascript:x", gameId: "" }, now);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["category", "gameId", "size", "sourceUrl", "title"]);
  });
});

describe("تعديل تحديث موجود", () => {
  const base = {
    gameId: "g1", title: "موسم", publishedAt: "2026-11-20T10:00", tzOffset: "-180", isUpcoming: "on",
    category: "SEASON", size: "MAJOR", summaryAr: "ملخص", originalText: "", sourceUrl: "", imageUrl: "",
  };
  it("تحديث قادم فات موعده: يتعدّل بدون ما يغيّر التاريخ", () => {
    const keep = new Date("2026-11-20T07:00:00Z");
    expect(parseUpdateInput(base, now, { keepDate: keep }).ok).toBe(true);
  });
  it("لو غيّر التاريخ لتاريخ ماضي والتحديث قادم = يرفض", () => {
    const keep = new Date("2026-11-25T07:00:00Z");
    expect(parseUpdateInput(base, now, { keepDate: keep }).ok).toBe(false);
  });
});

describe("parseSteamEditInput", () => {
  it("يتحقق من الملخص والتصنيف والحجم بس (العنوان الطويل من Steam ما يمنع الحفظ)", () => {
    expect(parseSteamEditInput({ title: "x".repeat(500), summaryAr: " ملخص ", category: "EVENT", size: "MINOR" })).toEqual({
      ok: true,
      data: { summaryAr: "ملخص", summaryStatus: "REVIEWED", category: "EVENT", size: "MINOR" },
    });
  });
  it("يرفض تصنيف غير معروف", () => {
    expect(parseSteamEditInput({ summaryAr: "", category: "X", size: "MINOR" }).ok).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { classifyUpdate, fetchSteamNews, syncSteamGame, toUpdateData, type SteamNewsItem } from "@/lib/steam";

const item = (over: Partial<SteamNewsItem> = {}): SteamNewsItem => ({
  gid: "123",
  title: "Counter-Strike 2 Update",
  url: "https://steamstore-a.akamaihd.net/news/externalpost/steam_community_announcements/123",
  contents: "[p]\\[ MAPS ][/p][list][*]Fixed gaps[/*][/list]",
  feedname: "steam_community_announcements",
  date: 1_795_000_000,
  tags: ["patchnotes"],
  ...over,
});

describe("classifyUpdate", () => {
  it("يصنّف حسب العنوان والمحتوى", () => {
    expect(classifyUpdate(item({ title: "Season 7: Rise of Doom" }))).toEqual({ category: "SEASON", size: "MAJOR" });
    expect(classifyUpdate(item({ title: "Balance Changes" }))).toMatchObject({ category: "BALANCE" });
    expect(classifyUpdate(item({ title: "Winter Event is live" }))).toMatchObject({ category: "EVENT" });
    expect(classifyUpdate(item({ title: "New DLC: Shadow" }))).toEqual({ category: "EXPANSION", size: "MAJOR" });
  });
  it("ملاحظات الإصلاح القصيرة = إصلاحات صغيرة", () => {
    expect(classifyUpdate(item())).toEqual({ category: "PATCH", size: "PATCH" });
  });
  it("الإعلان الطويل بصور كثيرة = تحديث كبير", () => {
    const long = item({ title: "Developer Blog", tags: [], contents: "[img]https://x.test/a.jpg[/img]".repeat(3) + "x".repeat(7000) });
    expect(classifyUpdate(long)).toEqual({ category: "GENERAL", size: "MAJOR" });
  });
});

describe("toUpdateData", () => {
  it("يحوّل خبر Steam لبيانات تحديث", () => {
    const d = toUpdateData(item({ contents: "[img]https://x.test/a.jpg[/img][p]Hi[/p]" }), "game-1");
    expect(d).toMatchObject({
      gameId: "game-1",
      externalId: "steam:123",
      source: "STEAM",
      title: "Counter-Strike 2 Update",
      imageUrl: "https://x.test/a.jpg",
      isUpcoming: false,
      publishedAt: new Date(1_795_000_000 * 1000),
    });
  });
  it("ما يقبل رابط مصدر غير http(s)", () => {
    expect(toUpdateData(item({ url: "javascript:x" }), "g").sourceUrl).toBeNull();
  });
});

describe("fetchSteamNews", () => {
  it("يطلب الإعلانات الرسمية فقط ويستبعد مواقع الأخبار الخارجية", async () => {
    let calledUrl = "";
    const fake = (async (url: string) => {
      calledUrl = url;
      return new Response(JSON.stringify({ appnews: { newsitems: [item(), item({ gid: "9", feedname: "PlayGround.ru" })] } }));
    }) as unknown as typeof fetch;
    const r = await fetchSteamNews(730, { fetchImpl: fake });
    expect(calledUrl).toContain("appid=730");
    expect(calledUrl).toContain("feeds=steam_community_announcements");
    expect(r.map((x) => x.gid)).toEqual(["123"]);
  });
  it("يرمي خطأ واضح لو Steam رجّع خطأ", async () => {
    const fake = (async () => new Response("nope", { status: 503 })) as unknown as typeof fetch;
    await expect(fetchSteamNews(730, { fetchImpl: fake })).rejects.toThrow(/503/);
  });
});

describe("syncSteamGame", () => {
  it("يضيف التحديثات الجديدة، وما يكررها، وما يمسح الملخص العربي اللي كتبه الأدمن", async () => {
    const game = await prisma.game.create({ data: { slug: "sync-test", name: "Sync Test", steamAppId: 999001, genre: "test" } });
    const fake = (async () =>
      new Response(JSON.stringify({ appnews: { newsitems: [item({ gid: "s1" }), item({ gid: "s2", title: "Season 2" })] } }))) as unknown as typeof fetch;

    expect(await syncSteamGame(game, { fetchImpl: fake })).toEqual({ created: 2, updated: 0 });

    await prisma.update.update({
      where: { externalId: "steam:s1" },
      data: { summaryAr: "ملخص الأدمن", summaryStatus: "REVIEWED", category: "EVENT", size: "MAJOR" },
    });
    expect(await syncSteamGame(game, { fetchImpl: fake })).toEqual({ created: 0, updated: 2 });

    const s1 = await prisma.update.findUnique({ where: { externalId: "steam:s1" } });
    // تعديلات الأدمن (الملخص والتصنيف والحجم) ما تنمسح مع السحب الجديد
    expect(s1).toMatchObject({ summaryAr: "ملخص الأدمن", summaryStatus: "REVIEWED", category: "EVENT", size: "MAJOR" });
    expect(await prisma.update.count({ where: { gameId: game.id } })).toBe(2);
    await prisma.game.delete({ where: { id: game.id } });
  });
});

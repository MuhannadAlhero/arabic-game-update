import { describe, expect, it } from "vitest";
import { categoryInfo, isHot, isNew } from "@/lib/badges";
import { coverGlow } from "@/lib/covers";
import { countdownParts } from "@/lib/format";
import { gameArt } from "@/lib/images";

const now = new Date("2026-11-26T12:00:00Z");
const HOUR = 3_600_000;

describe("gameArt", () => {
  it("ألعاب Steam تاخذ صورها الرسمية من Steam", () => {
    expect(gameArt({ steamAppId: 730, imageUrl: null })).toEqual({
      card: "https://cdn.akamai.steamstatic.com/steam/apps/730/header.jpg",
      hero: "https://cdn.akamai.steamstatic.com/steam/apps/730/library_hero.jpg",
      logo: "https://cdn.akamai.steamstatic.com/steam/apps/730/logo.png",
    });
  });
  it("الصورة اليدوية تُستخدم للألعاب اللي مو على Steam، بدون شعار", () => {
    expect(gameArt({ steamAppId: null, imageUrl: "https://example.com/a.jpg" })).toEqual({
      card: "https://example.com/a.jpg",
      hero: "https://example.com/a.jpg",
      logo: null,
    });
  });
  it("الصورة اليدوية تتقدّم على صور Steam", () => {
    expect(gameArt({ steamAppId: 730, imageUrl: "https://example.com/a.jpg" })?.card).toBe("https://example.com/a.jpg");
  });
  it("بدون Steam ولا صورة يرجع null (يبقى التدرّج اللوني)", () => {
    expect(gameArt({ steamAppId: null, imageUrl: null })).toBeNull();
    expect(gameArt({ steamAppId: null, imageUrl: "   " })).toBeNull();
  });
  it("يرفض روابط غير http(s)", () => {
    expect(gameArt({ steamAppId: null, imageUrl: "javascript:alert(1)" })).toBeNull();
  });
});

describe("countdownParts", () => {
  it("يقسم الوقت المتبقي لأيام وساعات ودقائق وثواني", () => {
    const t = new Date(now.getTime() + 2 * 24 * HOUR + 3 * HOUR + 4 * 60_000 + 5_000);
    expect(countdownParts(t, now)).toEqual({ days: 2, hours: 3, minutes: 4, seconds: 5, urgent: false, done: false });
  });
  it("أقل من ٢٤ ساعة = عاجل", () => {
    expect(countdownParts(new Date(now.getTime() + 23 * HOUR), now).urgent).toBe(true);
  });
  it("الوقت اللي فات = انتهى وكله أصفار", () => {
    expect(countdownParts(new Date(now.getTime() - 1000), now)).toEqual({
      days: 0, hours: 0, minutes: 0, seconds: 0, urgent: false, done: true,
    });
  });
});

describe("isNew", () => {
  it("جديد إذا نزل خلال آخر ٦ ساعات", () => {
    expect(isNew(new Date(now.getTime() - 5 * HOUR), now)).toBe(true);
    expect(isNew(new Date(now.getTime() - 7 * HOUR), now)).toBe(false);
  });
  it("التحديث القادم مو جديد", () => {
    expect(isNew(new Date(now.getTime() + HOUR), now)).toBe(false);
  });
});

describe("isHot", () => {
  it("٣ تعليقات أو أكثر = نقاش حار", () => {
    expect(isHot(3)).toBe(true);
    expect(isHot(2)).toBe(false);
  });
});

describe("categoryInfo", () => {
  it("يعطي اسم عربي وأيقونة لكل تصنيف", () => {
    expect(categoryInfo("SEASON")).toMatchObject({ label: "موسم جديد", icon: "trophy" });
    expect(categoryInfo("BALANCE")).toMatchObject({ label: "توازن", icon: "scale" });
    expect(categoryInfo("PATCH")).toMatchObject({ label: "إصلاحات", icon: "wrench" });
    expect(categoryInfo("EXPANSION")).toMatchObject({ label: "توسعة", icon: "map" });
    expect(categoryInfo("EVENT")).toMatchObject({ label: "فعالية", icon: "party" });
  });
  it("تصنيف غير معروف يرجع \"تحديث\"", () => {
    expect(categoryInfo("WHATEVER")).toMatchObject({ label: "تحديث", icon: "package" });
  });
});

describe("coverGlow", () => {
  it("يعطي لون توهّج لكل غلاف، ولون افتراضي للمجهول", () => {
    expect(coverGlow("amber")).toMatch(/^#[0-9a-f]{6}$/);
    expect(coverGlow("nope")).toBe(coverGlow("slate"));
  });
});

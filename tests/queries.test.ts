import { describe, expect, it } from "vitest";
import {
  getAdminStats, getAllGames, getBigUpdates, getGameBySlug, getLatestUpdates, getUpcomingUpdates, getUpdateById, searchGames,
} from "@/lib/queries";

describe("searchGames", () => {
  it("نص فاضي أو مسافات يرجع قائمة فاضية", async () => {
    expect(await searchGames("")).toEqual([]);
    expect(await searchGames("   ")).toEqual([]);
  });
  it("يلقى اللعبة بالاسم المختصر وبدون حساسية للأحرف", async () => {
    const r = await searchGames("CS2");
    expect(r.map((g) => g.slug)).toContain("counter-strike-2");
  });
  it("يلقى اللعبة بجزء من الاسم", async () => {
    const r = await searchGames("baldur");
    expect(r.map((g) => g.slug)).toEqual(["baldurs-gate-3"]);
  });
  it("يلقى اللعبة بالاسم العربي", async () => {
    const r = await searchGames("فورتنايت");
    expect(r.map((g) => g.slug)).toEqual(["fortnite"]);
  });
});

describe("getUpcomingUpdates", () => {
  it("يرجع القادمة فقط، الأقرب أولاً، ويستبعد اللي تاريخها فات", async () => {
    const r = await getUpcomingUpdates(10);
    expect(r.length).toBe(4);
    expect(r.every((u) => u.publishedAt > new Date())).toBe(true);
    expect(r.map((u) => u.game.slug)).toEqual(["dota-2", "fortnite", "counter-strike-2", "valorant"]);
    expect(r.some((u) => u.title.includes("كان قادماً"))).toBe(false);
  });
});

describe("getBigUpdates", () => {
  it("يرجع التحديثات الكبيرة والمواسم والفعاليات اللي نزلت، الأحدث أولاً", async () => {
    const r = await getBigUpdates(20);
    expect(r.length).toBeGreaterThan(0);
    expect(r[0].game.slug).toBe("cyberpunk-2077");
    expect(r.every((u) => u.size === "MAJOR" || ["SEASON", "EXPANSION", "EVENT"].includes(u.category))).toBe(true);
    expect(r.every((u) => u.publishedAt <= new Date())).toBe(true);
    expect(r.some((u) => u.category === "PATCH" && u.size !== "MAJOR")).toBe(false);
  });
});

describe("getLatestUpdates", () => {
  it("الأحدث أولاً، بدون القادمة، ومعه القادم اللي تاريخه فات", async () => {
    const r = await getLatestUpdates(50);
    expect(r[0].game.slug).toBe("cyberpunk-2077");
    expect(r.every((u) => u.publishedAt <= new Date())).toBe(true);
    expect(r.some((u) => u.title.includes("كان قادماً"))).toBe(true);
    expect(r[0]).toHaveProperty("_count.comments");
  });
  it("يحترم الحد", async () => {
    expect((await getLatestUpdates(4)).length).toBe(4);
  });
});

describe("getGameBySlug", () => {
  it("لعبة غير موجودة ترجع null", async () => {
    expect(await getGameBySlug("nope")).toBeNull();
  });
  it("يرجع اللعبة مع تحديثاتها، الأحدث تاريخاً أولاً", async () => {
    const g = await getGameBySlug("counter-strike-2");
    expect(g?.name).toBe("Counter-Strike 2");
    expect(g!.updates.length).toBe(4);
    expect(g!.updates[0].isUpcoming).toBe(true);
  });
});

describe("getUpdateById", () => {
  it("تحديث غير موجود يرجع null", async () => {
    expect(await getUpdateById("nope")).toBeNull();
  });
  it("يرجع التحديث مع اللعبة والتعليقات وأسماء المعلّقين", async () => {
    const [latest] = (await getLatestUpdates(50)).filter((u) => u.title === "تعديلات على الأسلحة والخرائط");
    const u = await getUpdateById(latest.id);
    expect(u?.game.slug).toBe("counter-strike-2");
    expect(u!.comments.length).toBe(3);
    expect(u!.comments[0].user.name).toBeTruthy();
  });
});

describe("getAllGames", () => {
  it("يرجع كل الألعاب مرتبة بالاسم مع عدد التحديثات", async () => {
    const games = await getAllGames();
    expect(games.length).toBe(8);
    expect(games[0].name).toBe("Apex Legends");
    expect(games.find((g) => g.slug === "counter-strike-2")?._count.updates).toBe(4);
  });
});

describe("getAdminStats", () => {
  it("يعدّ الألعاب والمسودات والتعليقات", async () => {
    const s = await getAdminStats();
    expect(s.games).toBe(8);
    expect(s.drafts).toBe(3);
    expect(s.comments).toBe(6);
    expect(s.updatesLast24h).toBeGreaterThanOrEqual(2);
  });
});

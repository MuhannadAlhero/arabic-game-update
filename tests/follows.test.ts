import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { getFollowedGames, getFollowedUpdates, isFollowing, toggleFollow } from "@/lib/follows";

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: { endsWith: "@f.test" } } });
});

describe("follows", () => {
  it("متابعة وإلغاء متابعة لعبة", async () => {
    const u = await prisma.user.create({ data: { name: "f1", email: `f1-${Date.now()}@f.test`, passwordHash: "!" } });
    const g = await prisma.game.findFirstOrThrow({ where: { slug: "dota-2" } });
    expect(await isFollowing(u.id, g.id)).toBe(false);
    expect(await toggleFollow(u.id, g.id)).toEqual({ ok: true, following: true });
    expect(await isFollowing(u.id, g.id)).toBe(true);
    expect(await toggleFollow(u.id, g.id)).toEqual({ ok: true, following: false });
    expect(await isFollowing(u.id, g.id)).toBe(false);
  });

  it("متابعة مزدوجة متزامنة ما تطيح", async () => {
    const u = await prisma.user.create({ data: { name: "f4", email: `f4-${Date.now()}@f.test`, passwordHash: "!" } });
    const g = await prisma.game.findFirstOrThrow({ where: { slug: "rust" } });
    const rs = await Promise.all([toggleFollow(u.id, g.id), toggleFollow(u.id, g.id)]);
    expect(rs.every((r) => r.ok)).toBe(true);
    expect(await prisma.follow.count({ where: { userId: u.id } })).toBeLessThanOrEqual(1);
  });

  it("لعبة غير موجودة ترجع خطأ", async () => {
    const u = await prisma.user.create({ data: { name: "f2", email: `f2-${Date.now()}@f.test`, passwordHash: "!" } });
    expect((await toggleFollow(u.id, "nope")).ok).toBe(false);
  });

  it("ألعابي: الألعاب المتابعة وآخر تحديثاتها المنشورة بس", async () => {
    const u = await prisma.user.create({ data: { name: "f3", email: `f3-${Date.now()}@f.test`, passwordHash: "!" } });
    const cs = await prisma.game.findFirstOrThrow({ where: { slug: "counter-strike-2" } });
    const rust = await prisma.game.findFirstOrThrow({ where: { slug: "rust" } });
    await toggleFollow(u.id, cs.id);
    await toggleFollow(u.id, rust.id);

    expect((await getFollowedGames(u.id)).map((g) => g.slug).sort()).toEqual(["counter-strike-2", "rust"]);
    const updates = await getFollowedUpdates(u.id, 20);
    expect(updates.length).toBeGreaterThan(0);
    expect(updates.every((x) => ["counter-strike-2", "rust"].includes(x.game.slug))).toBe(true);
    expect(updates.every((x) => x.publishedAt <= new Date())).toBe(true);
    const times = updates.map((x) => x.publishedAt.getTime());
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });
});

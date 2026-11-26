import { afterAll, describe, expect, it } from "vitest";
import {
  createGame,
  createManualUpdate,
  deleteGame,
  deleteUpdate,
  editSteamUpdate,
  editUpdate,
  listUpdatesAdmin,
  setUserRole,
  updateGame,
} from "@/lib/admin/data";
import type { GameData, UpdateData } from "@/lib/admin/validate";
import { prisma } from "@/lib/db";

const game = (over: Partial<GameData> = {}): GameData => ({
  name: "Test Game",
  slug: `test-game-${Date.now()}`,
  steamAppId: null,
  genre: "أكشن",
  aliases: "",
  cover: "slate",
  imageUrl: null,
  ...over,
});
const upd = (gameId: string, over: Partial<UpdateData> = {}): UpdateData => ({
  gameId,
  title: "تحديث يدوي",
  publishedAt: new Date(Date.now() + 5 * 86_400_000),
  isUpcoming: true,
  category: "SEASON",
  size: "MAJOR",
  summaryAr: "- ملخص",
  summaryStatus: "REVIEWED",
  originalText: "تفاصيل",
  sourceUrl: null,
  imageUrl: null,
  ...over,
});

afterAll(async () => {
  await prisma.game.deleteMany({ where: { slug: { startsWith: "test-game-" } } });
  await prisma.user.deleteMany({ where: { email: { endsWith: "@adm.test" } } });
});

describe("الألعاب", () => {
  it("يضيف لعبة ويعدّلها ويحذفها", async () => {
    const r = await createGame(game({ name: "Valorant", slug: "test-game-valorant" }));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect((await updateGame(r.id, game({ name: "Valorant 2", slug: "test-game-valorant" }))).ok).toBe(true);
    expect((await prisma.game.findUnique({ where: { id: r.id } }))?.name).toBe("Valorant 2");
    await deleteGame(r.id);
    expect(await prisma.game.findUnique({ where: { id: r.id } })).toBeNull();
  });
  it("يرفض رابط أو رقم Steam مكرر برسالة واضحة", async () => {
    expect(await createGame(game({ slug: "counter-strike-2" }))).toEqual({ ok: false, errors: { slug: expect.any(String) } });
    expect(await createGame(game({ steamAppId: 730 }))).toEqual({ ok: false, errors: { steamAppId: expect.any(String) } });
    const other = await createGame(game({ slug: "test-game-dup-check" }));
    if (!other.ok) throw new Error("setup");
    expect(await updateGame(other.id, game({ slug: "rust" }))).toEqual({ ok: false, errors: { slug: expect.any(String) } });
  });
});

describe("التحديثات", () => {
  it("يضيف تحديث يدوي قادم يطلع في القادمة", async () => {
    const g = await createGame(game());
    if (!g.ok) throw new Error("setup");
    const r = await createManualUpdate(upd(g.id));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const u = await prisma.update.findUniqueOrThrow({ where: { id: r.id } });
    expect(u).toMatchObject({ source: "MANUAL", isUpcoming: true, summaryStatus: "REVIEWED" });
  });
  it("يرفض لعبة غير موجودة", async () => {
    expect((await createManualUpdate(upd("nope"))).ok).toBe(false);
  });
  it("تحديث يدوي: كل الحقول تتعدّل", async () => {
    const g = await createGame(game());
    if (!g.ok) throw new Error("setup");
    const r = await createManualUpdate(upd(g.id));
    if (!r.ok) throw new Error("setup");
    await editUpdate(r.id, upd(g.id, { title: "عنوان جديد", originalText: "جديد", isUpcoming: false, publishedAt: new Date(Date.now() - 1000) }));
    expect(await prisma.update.findUniqueOrThrow({ where: { id: r.id } })).toMatchObject({ title: "عنوان جديد", originalText: "جديد", isUpcoming: false });
  });
  it("تحديث Steam: الملخص والتصنيف والحجم بس يتعدّلون، والنص الرسمي يبقى", async () => {
    const steam = await prisma.update.findFirstOrThrow({ where: { source: "STEAM" } });
    await editSteamUpdate(steam.id, { summaryAr: "ملخص الأدمن", summaryStatus: "REVIEWED", category: "EVENT", size: "MINOR" });
    // ولو انرسل نموذج كامل بالغلط، برضه ما يتغيّر العنوان والنص
    await editUpdate(steam.id, upd(steam.gameId, { title: "محاولة تغيير", originalText: "x", summaryAr: "ملخص الأدمن", category: "EVENT", size: "MINOR" }));
    const after = await prisma.update.findUniqueOrThrow({ where: { id: steam.id } });
    expect(after).toMatchObject({ title: steam.title, originalText: steam.originalText, summaryAr: "ملخص الأدمن", category: "EVENT", size: "MINOR" });
  });
  it("ما يحذف تحديث Steam (بيرجع مع السحب الجاي وتضيع تعليقاته)", async () => {
    const steam = await prisma.update.findFirstOrThrow({ where: { source: "STEAM" } });
    expect((await deleteUpdate(steam.id)).ok).toBe(false);
    expect(await prisma.update.findUnique({ where: { id: steam.id } })).not.toBeNull();
  });
  it("يحذف التحديث", async () => {
    const g = await createGame(game());
    if (!g.ok) throw new Error("setup");
    const r = await createManualUpdate(upd(g.id));
    if (!r.ok) throw new Error("setup");
    expect((await deleteUpdate(r.id)).ok).toBe(true);
    expect(await prisma.update.findUnique({ where: { id: r.id } })).toBeNull();
  });
  it("الفلترة: بدون ملخص، ومسودات، وحسب اللعبة", async () => {
    const missing = await listUpdatesAdmin({ summary: "missing" });
    expect(missing.length).toBeGreaterThan(0);
    expect(missing.every((u) => !u.summaryAr)).toBe(true);
    const drafts = await listUpdatesAdmin({ summary: "draft" });
    expect(drafts.every((u) => u.summaryStatus === "AI_DRAFT")).toBe(true);
    const cs = await prisma.game.findFirstOrThrow({ where: { slug: "counter-strike-2" } });
    const byGame = await listUpdatesAdmin({ gameId: cs.id });
    expect(byGame.length).toBeGreaterThan(0);
    expect(byGame.every((u) => u.gameId === cs.id)).toBe(true);
  });
});

describe("صلاحيات المستخدمين", () => {
  it("الأدمن يرقّي وينزّل غيره، بس ما يقدر يغيّر نفسه", async () => {
    const a = await prisma.user.create({ data: { name: "a", email: "a@adm.test", passwordHash: "!", role: "ADMIN" } });
    const b = await prisma.user.create({ data: { name: "b", email: "b@adm.test", passwordHash: "!" } });
    expect(await setUserRole(a.id, b.id, "ADMIN")).toEqual({ ok: true });
    expect((await prisma.user.findUniqueOrThrow({ where: { id: b.id } })).role).toBe("ADMIN");
    expect((await setUserRole(a.id, a.id, "USER")).ok).toBe(false);
    expect((await setUserRole(a.id, b.id, "GOD")).ok).toBe(false);
  });
});

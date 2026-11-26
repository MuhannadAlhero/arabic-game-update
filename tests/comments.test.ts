import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addComment, deleteComment, getComments, toggleLike } from "@/lib/comments";
import { prisma } from "@/lib/db";

let updateId: string;
let alice: string;
let bob: string;
let admin: string;
const later = (s: number) => new Date(Date.now() + s * 1000);

beforeAll(async () => {
  updateId = (await prisma.update.findFirstOrThrow({ where: { title: "تعديلات على الأسلحة والخرائط" } })).id;
  const mk = (name: string, role = "USER") =>
    prisma.user.create({ data: { name, email: `${name}-${Date.now()}@c.test`, passwordHash: "!", role } }).then((u) => u.id);
  [alice, bob, admin] = await Promise.all([mk("alice"), mk("bob"), mk("admin", "ADMIN")]);
});

// نحذف المستخدمين وتنحذف معهم تعليقاتهم وإعجاباتهم، عشان باقي الاختبارات تلقى البيانات زي ما هي
afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: { endsWith: "@c.test" } } });
});

describe("addComment", () => {
  it("يضيف تعليق بعد ما يشيل المسافات", async () => {
    const r = await addComment({ userId: alice, updateId, body: "  تحديث حلو  " });
    expect(r.ok).toBe(true);
    if (r.ok) expect((await prisma.comment.findUnique({ where: { id: r.id } }))?.body).toBe("تحديث حلو");
  });
  it("يرفض التعليق الفاضي والطويل جداً", async () => {
    expect(await addComment({ userId: bob, updateId, body: "   " })).toEqual({ ok: false, error: expect.any(String) });
    expect(await addComment({ userId: bob, updateId, body: "x".repeat(1001) })).toEqual({ ok: false, error: expect.any(String) });
  });
  it("يرفض تحديث غير موجود", async () => {
    expect((await addComment({ userId: bob, updateId: "nope", body: "hi" })).ok).toBe(false);
  });
  it("يمنع التعليقات المتتالية بسرعة (أقل من ١٠ ثواني)", async () => {
    expect((await addComment({ userId: bob, updateId, body: "أول", now: later(100) })).ok).toBe(true);
    expect(await addComment({ userId: bob, updateId, body: "ثاني", now: later(105) })).toEqual({ ok: false, error: expect.stringContaining("ثواني") });
    expect((await addComment({ userId: bob, updateId, body: "ثالث", now: later(120) })).ok).toBe(true);
  });
});

describe("التعليقات المتزامنة", () => {
  it("٥ تعليقات بنفس اللحظة: واحد بس ينقبل", async () => {
    const racer = await prisma.user.create({ data: { name: "racer", email: `racer-${Date.now()}@c.test`, passwordHash: "!" } });
    const now = later(1000);
    const results = await Promise.all(
      Array.from({ length: 5 }, (_, i) => addComment({ userId: racer.id, updateId, body: `سبام ${i}`, now })),
    );
    expect(results.filter((r) => r.ok).length).toBe(1);
    expect(await prisma.comment.count({ where: { userId: racer.id } })).toBe(1);
    await prisma.user.delete({ where: { id: racer.id } });
  });
});

describe("الردود", () => {
  it("الرد ينربط بالتعليق، والرد على رد ينربط بالتعليق الأصلي (مستوى واحد)", async () => {
    const top = await addComment({ userId: alice, updateId, body: "أصلي", now: later(200) });
    if (!top.ok) throw new Error("setup");
    const reply = await addComment({ userId: bob, updateId, body: "رد", parentId: top.id, now: later(200) });
    if (!reply.ok) throw new Error("reply");
    const nested = await addComment({ userId: alice, updateId, body: "رد على رد", parentId: reply.id, now: later(215) });
    if (!nested.ok) throw new Error("nested");
    const n = await prisma.comment.findUniqueOrThrow({ where: { id: nested.id } });
    expect(n.parentId).toBe(top.id);
  });
  it("يرفض الرد على تعليق من تحديث ثاني", async () => {
    const other = await prisma.update.findFirstOrThrow({ where: { id: { not: updateId } } });
    const c = await prisma.comment.create({ data: { updateId: other.id, userId: alice, body: "هناك" } });
    expect((await addComment({ userId: bob, updateId, body: "x", parentId: c.id, now: later(300) })).ok).toBe(false);
  });
});

describe("toggleLike", () => {
  it("إعجاب ثم إلغاء، وما يقدر يعجب بتعليقه", async () => {
    const c = await prisma.comment.create({ data: { updateId, userId: alice, body: "لايكات" } });
    expect(await toggleLike({ userId: bob, commentId: c.id })).toEqual({ ok: true, liked: true });
    expect(await prisma.commentLike.count({ where: { commentId: c.id } })).toBe(1);
    expect(await toggleLike({ userId: bob, commentId: c.id })).toEqual({ ok: true, liked: false });
    expect(await toggleLike({ userId: alice, commentId: c.id })).toEqual({ ok: false, error: expect.any(String) });
  });
});

describe("ضغطتين بنفس اللحظة", () => {
  it("إعجاب مزدوج متزامن ما يطيح", async () => {
    const c = await prisma.comment.create({ data: { updateId, userId: alice, body: "دبل كليك" } });
    const rs = await Promise.all([toggleLike({ userId: bob, commentId: c.id }), toggleLike({ userId: bob, commentId: c.id })]);
    expect(rs.every((r) => r.ok)).toBe(true);
    expect(await prisma.commentLike.count({ where: { commentId: c.id } })).toBeLessThanOrEqual(1);
  });
});

describe("deleteComment", () => {
  it("صاحب التعليق يحذفه، وغيره لا، والأدمن يحذف أي تعليق", async () => {
    const c1 = await prisma.comment.create({ data: { updateId, userId: alice, body: "للحذف" } });
    expect((await deleteComment({ userId: bob, role: "USER", commentId: c1.id })).ok).toBe(false);
    expect((await deleteComment({ userId: alice, role: "USER", commentId: c1.id })).ok).toBe(true);
    const c2 = await prisma.comment.create({ data: { updateId, userId: alice, body: "للأدمن" } });
    expect((await deleteComment({ userId: admin, role: "ADMIN", commentId: c2.id })).ok).toBe(true);
    expect(await prisma.comment.count({ where: { id: { in: [c1.id, c2.id] } } })).toBe(0);
  });
});

describe("getComments", () => {
  it("الأكثر إعجاباً فوق، والردود تحت تعليقها بالترتيب، ومعها likedByMe", async () => {
    const u = await prisma.update.findFirstOrThrow({ where: { title: "باتش توازن كبير" } });
    const a = await prisma.comment.create({ data: { updateId: u.id, userId: alice, body: "بدون لايك" } });
    const b = await prisma.comment.create({ data: { updateId: u.id, userId: alice, body: "عليه لايك" } });
    await prisma.commentLike.create({ data: { userId: bob, commentId: b.id } });
    await prisma.comment.create({ data: { updateId: u.id, userId: bob, body: "رد ١", parentId: a.id, createdAt: later(1) } });
    await prisma.comment.create({ data: { updateId: u.id, userId: alice, body: "رد ٢", parentId: a.id, createdAt: later(2) } });

    const list = await getComments(u.id, bob);
    const ids = list.map((c) => c.id);
    expect(ids.indexOf(b.id)).toBeLessThan(ids.indexOf(a.id));
    expect(list.find((c) => c.id === b.id)).toMatchObject({ likeCount: 1, likedByMe: true });
    expect(list.find((c) => c.id === a.id)?.replies.map((r) => r.body)).toEqual(["رد ١", "رد ٢"]);
    expect(list.every((c) => !("passwordHash" in c.user))).toBe(true);
  });
});

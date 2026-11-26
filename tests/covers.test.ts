import { describe, expect, it } from "vitest";
import { COVER_KEYS, coverClass } from "@/lib/covers";

describe("coverClass", () => {
  it("يحوّل مفتاح اللون لكلاسات تدرّج ثابتة", () => {
    expect(coverClass("amber")).toBe("from-amber-700 to-gray-900");
  });
  it("مفتاح غير معروف (مثلاً من Steam أو قيمة قديمة) يرجع لون افتراضي بدل ما يختفي التدرّج", () => {
    expect(coverClass("from-amber-700 to-gray-900")).toBe(coverClass("slate"));
    expect(coverClass("")).toBe(coverClass("slate"));
  });
  it("كل الألعاب في البيانات التجريبية تستخدم مفاتيح معروفة", async () => {
    const { prisma } = await import("@/lib/db");
    const covers = (await prisma.game.findMany({ select: { cover: true } })).map((g) => g.cover);
    expect(covers.every((c) => (COVER_KEYS as readonly string[]).includes(c))).toBe(true);
  });
});

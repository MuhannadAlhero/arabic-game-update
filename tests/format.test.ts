import { describe, expect, it } from "vitest";
import { daysUntil, timeAgoAr } from "@/lib/format";

const now = new Date("2026-11-26T12:00:00Z");
const HOUR = 3_600_000;

describe("daysUntil", () => {
  it("يحسب الأيام المتبقية", () => {
    expect(daysUntil(new Date(now.getTime() + 5 * 24 * HOUR), now)).toBe(5);
  });
  it("يقرّب للأعلى إذا باقي جزء من يوم", () => {
    expect(daysUntil(new Date(now.getTime() + 30 * HOUR), now)).toBe(2);
  });
  it("لا يرجع رقم سالب لتاريخ فات", () => {
    expect(daysUntil(new Date(now.getTime() - 3 * HOUR), now)).toBe(0);
  });
});

describe("timeAgoAr", () => {
  it("يكتب الساعات بالعربي", () => {
    expect(timeAgoAr(new Date(now.getTime() - 3 * HOUR), now)).toContain("ساعات");
  });
  it("يكتب الأيام بالعربي", () => {
    expect(timeAgoAr(new Date(now.getTime() - 4 * 24 * HOUR), now)).toContain("أيام");
  });
  it("يكتب الوقت القادم", () => {
    expect(timeAgoAr(new Date(now.getTime() + 5 * 24 * HOUR), now)).toContain("خلال");
  });
});

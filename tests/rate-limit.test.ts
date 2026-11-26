import { describe, expect, it } from "vitest";
import { logIn, signUp } from "@/lib/auth/accounts";
import { prisma } from "@/lib/db";

const later = (min: number) => new Date(Date.now() + min * 60_000);

describe("حد محاولات الدخول", () => {
  it("بعد ٥ محاولات غلط للإيميل نفسه: يرفض حتى كلمة المرور الصح لين تمر ١٥ دقيقة", async () => {
    await signUp({ name: "حماية", email: "rl@rl.test", password: "correct-pass-1" });
    for (let i = 0; i < 5; i++) {
      expect((await logIn({ email: "rl@rl.test", password: "wrong", now: later(0) })).ok).toBe(false);
    }
    const blocked = await logIn({ email: "rl@rl.test", password: "correct-pass-1", now: later(1) });
    expect(blocked).toEqual({ ok: false, error: expect.stringContaining("محاولات كثيرة") });
    expect((await logIn({ email: "rl@rl.test", password: "correct-pass-1", now: later(16) })).ok).toBe(true);
  });

  it("الدخول الناجح يمسح المحاولات الفاشلة السابقة", async () => {
    await signUp({ name: "حماية٢", email: "rl2@rl.test", password: "correct-pass-1" });
    for (let i = 0; i < 4; i++) await logIn({ email: "rl2@rl.test", password: "wrong" });
    expect((await logIn({ email: "rl2@rl.test", password: "correct-pass-1" })).ok).toBe(true);
    expect(await prisma.loginAttempt.count({ where: { key: "email:rl2@rl.test" } })).toBe(0);
  });

  it("حد أعلى لنفس عنوان الشبكة (IP) حتى لو جرّب إيميلات مختلفة", async () => {
    for (let i = 0; i < 20; i++) {
      await logIn({ email: `ghost${i}@rl.test`, password: "x", ip: "203.0.113.9", now: later(0) });
    }
    const r = await logIn({ email: "another@rl.test", password: "x", ip: "203.0.113.9", now: later(1) });
    expect(r).toEqual({ ok: false, error: expect.stringContaining("محاولات كثيرة") });
  });
});

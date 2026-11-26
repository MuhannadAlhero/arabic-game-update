import { describe, expect, it } from "vitest";
import { logIn, signUp, validateSignup } from "@/lib/auth/accounts";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, invalidateSession, validateSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

const DAY = 86_400_000;

describe("password", () => {
  it("يشفّر كلمة المرور ويتحقق منها", async () => {
    const h = await hashPassword("super-secret-1");
    expect(h).not.toContain("super-secret-1");
    expect(await verifyPassword("super-secret-1", h)).toBe(true);
    expect(await verifyPassword("wrong", h)).toBe(false);
  });
  it("هاش غير صالح يرجع false بدل ما يطيح", async () => {
    expect(await verifyPassword("x", "!")).toBe(false);
  });
});

describe("validateSignup", () => {
  it("يقبل بيانات صحيحة", () => {
    expect(validateSignup({ name: "مهند", email: "a@b.co", password: "12345678" })).toEqual({});
  });
  it("يرفض الاسم القصير والإيميل الغلط وكلمة المرور القصيرة", () => {
    expect(validateSignup({ name: "م", email: "nope", password: "123" })).toEqual({
      name: expect.any(String),
      email: expect.any(String),
      password: expect.any(String),
    });
  });
});

describe("حد كلمة المرور بالبايت (bcrypt يقرأ أول ٧٢ بايت بس)", () => {
  it("يرفض كلمة مرور عربية أطول من ٧٢ بايت", () => {
    expect(validateSignup({ name: "مهند", email: "a@b.co", password: "ك".repeat(37) }).password).toBeTruthy();
    expect(validateSignup({ name: "مهند", email: "a@b.co", password: "ك".repeat(36) })).toEqual({});
  });
});

describe("signUp / logIn", () => {
  it("يسجّل حساب جديد ويدخل فيه، والإيميل بدون حساسية للأحرف", async () => {
    const r = await signUp({ name: "لاعب", email: "Player@Test.co", password: "password-123" });
    expect(r.ok).toBe(true);
    const user = await prisma.user.findUnique({ where: { email: "player@test.co" } });
    expect(user?.passwordHash).not.toBe("password-123");
    expect(await logIn({ email: "PLAYER@test.co", password: "password-123" })).toEqual({ ok: true, userId: user!.id });
  });
  it("ما يسمح بإيميل مكرر", async () => {
    await signUp({ name: "أول", email: "dup@test.co", password: "password-123" });
    const r = await signUp({ name: "ثاني", email: "DUP@test.co", password: "password-123" });
    expect(r).toEqual({ ok: false, errors: { email: expect.any(String) } });
  });
  it("كلمة مرور غلط أو إيميل مو موجود = نفس الرسالة", async () => {
    const a = await logIn({ email: "player@test.co", password: "wrong-pass" });
    const b = await logIn({ email: "ghost@test.co", password: "whatever-1" });
    expect(a.ok).toBe(false);
    expect(a).toEqual(b);
  });
});

describe("sessions", () => {
  it("ينشئ جلسة ويتحقق منها، وما يحفظ التوكن نفسه", async () => {
    const user = await prisma.user.findFirstOrThrow();
    const { token } = await createSession(user.id);
    expect(await prisma.session.findUnique({ where: { id: token } })).toBeNull();
    const v = await validateSession(token);
    expect(v?.user.id).toBe(user.id);
    expect(v?.user).not.toHaveProperty("passwordHash");
  });
  it("الجلسة المنتهية ترجع null وتنحذف", async () => {
    const user = await prisma.user.findFirstOrThrow();
    const { token } = await createSession(user.id, new Date(Date.now() - 31 * DAY));
    expect(await validateSession(token)).toBeNull();
    expect(await validateSession(token, new Date(Date.now() - 31 * DAY))).toBeNull();
  });
  it("توكن عشوائي أو فاضي يرجع null", async () => {
    expect(await validateSession("nope")).toBeNull();
    expect(await validateSession("")).toBeNull();
  });
  it("تسجيل الخروج يلغي الجلسة", async () => {
    const user = await prisma.user.findFirstOrThrow();
    const { token } = await createSession(user.id);
    await invalidateSession(token);
    expect(await validateSession(token)).toBeNull();
  });
});

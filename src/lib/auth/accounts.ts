import { prisma } from "@/lib/db";
import { dummyHash, hashPassword, verifyPassword } from "./password";

export type SignupInput = { name: string; email: string; password: string };
export type FieldErrors = Partial<Record<keyof SignupInput, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateSignup({ name, email, password }: SignupInput): FieldErrors {
  const errors: FieldErrors = {};
  const n = name.trim();
  if (n.length < 2 || n.length > 30) errors.name = "الاسم لازم يكون بين ٢ و ٣٠ حرف";
  if (!EMAIL_RE.test(email.trim()) || email.length > 254) errors.email = "اكتب إيميل صحيح";
  if (password.length < 8) errors.password = "كلمة المرور لازم ٨ أحرف أو أكثر";
  // bcrypt يقرأ أول ٧٢ بايت بس، والحرف العربي = ٢ بايت، فنرفض الأطول بدل ما نقصّه بصمت
  else if (Buffer.byteLength(password, "utf8") > 72) errors.password = "كلمة المرور طويلة جداً (حدها ٣٦ حرف عربي أو ٧٢ حرف إنجليزي)";
  return errors;
}

export async function signUp(input: SignupInput): Promise<{ ok: true; userId: string } | { ok: false; errors: FieldErrors }> {
  const errors = validateSignup(input);
  if (Object.keys(errors).length) return { ok: false, errors };
  const email = input.email.trim().toLowerCase();
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) {
    return { ok: false, errors: { email: "فيه حساب بهذا الإيميل، جرّب تسجّل دخول" } };
  }
  const user = await prisma.user.create({
    data: { name: input.name.trim(), email, passwordHash: await hashPassword(input.password) },
  });
  return { ok: true, userId: user.id };
}

const LOGIN_ERROR = "الإيميل أو كلمة المرور غلط";

export async function logIn({ email, password }: { email: string; password: string }): Promise<{ ok: true; userId: string } | { ok: false; error: string }> {
  if (password.length > 256) return { ok: false, error: LOGIN_ERROR };
  const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  // نقارن دايماً (حتى لو الحساب مو موجود) عشان ما نكشف الإيميلات المسجّلة من وقت الرد
  const valid = await verifyPassword(password, user?.passwordHash ?? (await dummyHash()));
  if (!user || !valid) return { ok: false, error: LOGIN_ERROR };
  return { ok: true, userId: user.id };
}

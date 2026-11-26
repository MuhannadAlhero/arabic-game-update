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

// حد محاولات الدخول الفاشلة خلال ١٥ دقيقة
const WINDOW_MS = 15 * 60_000;
const MAX_PER_EMAIL = 5;
const MAX_PER_IP = 20;
const TOO_MANY = "محاولات كثيرة. جرّب بعد ١٥ دقيقة";

async function failuresSince(key: string, since: Date) {
  return prisma.loginAttempt.count({ where: { key, createdAt: { gt: since } } });
}

export async function logIn({
  email,
  password,
  ip,
  now = new Date(),
}: {
  email: string;
  password: string;
  ip?: string | null;
  now?: Date;
}): Promise<{ ok: true; userId: string } | { ok: false; error: string }> {
  const normalized = email.trim().toLowerCase();
  const emailKey = `email:${normalized}`;
  const ipKey = ip ? `ip:${ip}` : null;

  const since = new Date(now.getTime() - WINDOW_MS);
  const [byEmail, byIp] = await Promise.all([failuresSince(emailKey, since), ipKey ? failuresSince(ipKey, since) : 0]);
  if (byEmail >= MAX_PER_EMAIL || byIp >= MAX_PER_IP) return { ok: false, error: TOO_MANY };

  const fail = async () => {
    await prisma.loginAttempt.createMany({
      data: [{ key: emailKey, createdAt: now }, ...(ipKey ? [{ key: ipKey, createdAt: now }] : [])],
    });
    return { ok: false as const, error: LOGIN_ERROR };
  };

  if (password.length > 256) return fail();
  const user = await prisma.user.findUnique({ where: { email: normalized } });
  // نقارن دايماً (حتى لو الحساب مو موجود) عشان ما نكشف الإيميلات المسجّلة من وقت الرد
  const valid = await verifyPassword(password, user?.passwordHash ?? (await dummyHash()));
  if (!user || !valid) return fail();

  await prisma.loginAttempt.deleteMany({ where: { key: emailKey } });
  return { ok: true, userId: user.id };
}

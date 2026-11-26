import { cookies, headers } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";
import { createSession, invalidateSession, validateSession } from "./session";

const COOKIE = "gn_session";

/** يقرأ توكن الجلسة من ترويسة Cookie في الطلب */
export function tokenFromCookieHeader(header: string | null): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === COOKIE) {
      const v = part.slice(i + 1).trim();
      return v || null;
    }
  }
  return null;
}

async function readUser() {
  // نقرأ من headers() بدل cookies(): في Next.js 16.4 (وضع التطوير) قراءة cookies() في الصفحة
  // اللي تنعرض بعد Server Action تطيح بخطأ داخلي "cookies object". الكتابة تبقى بـ cookies().
  const token = tokenFromCookieHeader((await headers()).get("cookie"));
  if (!token) return null;
  const result = await validateSession(token);
  return result?.user ?? null;
}

/**
 * للصفحات والمكوّنات: المستخدم الحالي (أو null)، مخزّن لكل طلب عشان ما نسأل قاعدة البيانات أكثر من مرة.
 */
export const getCurrentUser = cache(async () => {
  // ننتظر الطلب الفعلي قبل ما نقرأ الوقت أو قاعدة البيانات (Cache Components)
  await connection();
  return readUser();
});

/**
 * للـ Server Actions: نفس الشي بدون التخزين. لو استخدمنا النسخة المخزّنة داخل action،
 * الصفحة اللي تنعرض بعده تاخذ نفس النتيجة المخزّنة ويطيح Next.js بخطأ "cookies object".
 */
export function getActionUser() {
  return readUser();
}

/** يُستدعى من Server Action فقط */
export async function startSession(userId: string) {
  const store = await cookies();
  // نلغي أي جلسة قديمة كانت في هذا المتصفح قبل ما نسوي جديدة
  const old = store.get(COOKIE)?.value;
  if (old) await invalidateSession(old);
  const { token, expiresAt } = await createSession(userId);
  store.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

/** يُستدعى من Server Action فقط */
export async function endSession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await invalidateSession(token);
  store.delete(COOKIE);
}

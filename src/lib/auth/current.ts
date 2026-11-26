import { cookies } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";
import { createSession, invalidateSession, validateSession } from "./session";

const COOKIE = "gn_session";

/** المستخدم الحالي من الكوكي (أو null). مخزّن لكل طلب عشان ما نسأل قاعدة البيانات أكثر من مرة */
export const getCurrentUser = cache(async () => {
  // ننتظر الطلب الفعلي قبل ما نقرأ الوقت أو قاعدة البيانات (Cache Components)
  await connection();
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const result = await validateSession(token);
  return result?.user ?? null;
});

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

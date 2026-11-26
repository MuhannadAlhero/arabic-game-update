import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/lib/db";

const DAY = 86_400_000;
export const SESSION_DAYS = 30;

// التوكن يروح للمتصفح في كوكي، وقاعدة البيانات تحفظ الـ sha256 حقه بس
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: string, now: Date = new Date()) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(now.getTime() + SESSION_DAYS * DAY);
  await prisma.session.create({ data: { id: hashToken(token), userId, expiresAt } });
  return { token, expiresAt };
}

export type SessionUser = { id: string; name: string; email: string; role: string };

/**
 * يرجع المستخدم لو الجلسة صالحة. مدة الجلسة ثابتة (٣٠ يوم من الدخول) مثل الكوكي بالضبط،
 * لأن الصفحات ما تقدر تحدّث الكوكي — فلو مددناها هنا بس، الكوكي بينتهي قبلها.
 */
export async function validateSession(token: string, now: Date = new Date()) {
  if (!token) return null;
  const id = hashToken(token);
  const session = await prisma.session.findUnique({
    where: { id },
    include: { user: { select: { id: true, name: true, email: true, role: true } } },
  });
  if (!session) return null;
  if (session.expiresAt <= now) {
    await prisma.session.deleteMany({ where: { id } });
    return null;
  }
  return { user: session.user as SessionUser, expiresAt: session.expiresAt };
}

export async function invalidateSession(token: string) {
  if (!token) return;
  await prisma.session.deleteMany({ where: { id: hashToken(token) } });
}

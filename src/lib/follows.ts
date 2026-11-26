import { isUniqueViolation, prisma } from "@/lib/db";
import type { UpdateWithGame } from "@/lib/queries";

export async function isFollowing(userId: string, gameId: string): Promise<boolean> {
  return !!(await prisma.follow.findUnique({ where: { userId_gameId: { userId, gameId } }, select: { userId: true } }));
}

export async function toggleFollow(userId: string, gameId: string): Promise<{ ok: true; following: boolean } | { ok: false; error: string }> {
  const game = await prisma.game.findUnique({ where: { id: gameId }, select: { id: true } });
  if (!game) return { ok: false, error: "اللعبة غير موجودة" };
  // آمن مع الضغط المزدوج: الحذف ما يطيح لو انحذف قبل، والإضافة المكررة تنحسب "متابع"
  if (await prisma.follow.findUnique({ where: { userId_gameId: { userId, gameId } } })) {
    await prisma.follow.deleteMany({ where: { userId, gameId } });
    return { ok: true, following: false };
  }
  try {
    await prisma.follow.create({ data: { userId, gameId } });
  } catch (e) {
    if (!isUniqueViolation(e)) throw e;
  }
  return { ok: true, following: true };
}

export function getFollowedGames(userId: string) {
  return prisma.game.findMany({ where: { follows: { some: { userId } } }, orderBy: { name: "asc" } });
}

/** آخر التحديثات المنشورة للألعاب اللي يتابعها المستخدم */
export function getFollowedUpdates(userId: string, limit: number, now: Date = new Date()): Promise<UpdateWithGame[]> {
  return prisma.update.findMany({
    where: { publishedAt: { lte: now }, game: { follows: { some: { userId } } } },
    orderBy: { publishedAt: "desc" },
    take: limit,
    include: { game: true, _count: { select: { comments: true } } },
  });
}

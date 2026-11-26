import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

const withGame = {
  game: true,
  _count: { select: { comments: true } },
} satisfies Prisma.UpdateInclude;

export type UpdateWithGame = Prisma.UpdateGetPayload<{ include: typeof withGame }>;

/** آخر التحديثات المنشورة (يشمل "القادم" اللي وصل تاريخه)، الأحدث أولاً */
export function getLatestUpdates(limit: number, now: Date = new Date()): Promise<UpdateWithGame[]> {
  return prisma.update.findMany({
    where: { publishedAt: { lte: now } },
    orderBy: { publishedAt: "desc" },
    take: limit,
    include: withGame,
  });
}

/** التحديثات الكبيرة والمواسم والتوسعات والفعاليات اللي نزلت، الأحدث أولاً */
export function getBigUpdates(limit: number, now: Date = new Date()): Promise<UpdateWithGame[]> {
  return prisma.update.findMany({
    where: {
      publishedAt: { lte: now },
      OR: [{ size: "MAJOR" }, { category: { in: ["SEASON", "EXPANSION", "EVENT"] } }],
    },
    orderBy: { publishedAt: "desc" },
    take: limit,
    include: withGame,
  });
}

/** التحديثات المعلن عنها اللي ما جا وقتها، الأقرب أولاً */
export function getUpcomingUpdates(limit: number, now: Date = new Date()): Promise<UpdateWithGame[]> {
  return prisma.update.findMany({
    where: { isUpcoming: true, publishedAt: { gt: now } },
    orderBy: { publishedAt: "asc" },
    take: limit,
    include: withGame,
  });
}

export function getGameBySlug(slug: string) {
  return prisma.game.findUnique({
    where: { slug },
    include: {
      updates: { orderBy: { publishedAt: "desc" }, include: { _count: { select: { comments: true } } } },
      _count: { select: { follows: true } },
    },
  });
}
export type GameWithUpdates = NonNullable<Awaited<ReturnType<typeof getGameBySlug>>>;

export function getUpdateById(id: string) {
  return prisma.update.findUnique({
    where: { id },
    include: {
      game: true,
      comments: { orderBy: { createdAt: "desc" }, include: { user: { select: { name: true } } } },
    },
  });
}
export type UpdateFull = NonNullable<Awaited<ReturnType<typeof getUpdateById>>>;

/**
 * بحث بالاسم أو الأسماء المختصرة، بدون حساسية للأحرف.
 * التصفية في JavaScript لأن SQLite وPostgreSQL يختلفون في البحث غير الحساس للأحرف؛
 * يكفي لمئات الألعاب، وننقله لبحث نصّي في قاعدة البيانات لما يكبر العدد.
 */
export async function searchGames(q: string) {
  const term = q.trim().toLowerCase();
  if (!term) return [];
  const games = await prisma.game.findMany({ orderBy: { name: "asc" } });
  return games.filter(
    (g) => g.name.toLowerCase().includes(term) || g.aliases.toLowerCase().split(",").some((a) => a.trim().includes(term)),
  );
}

export function getAllGames() {
  return prisma.game.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { updates: true } } } });
}

export async function getAdminStats(now: Date = new Date()) {
  const dayAgo = new Date(now.getTime() - 24 * 3_600_000);
  const [games, updatesLast24h, drafts, comments] = await Promise.all([
    prisma.game.count(),
    prisma.update.count({ where: { publishedAt: { gte: dayAgo, lte: now } } }),
    prisma.update.count({ where: { summaryStatus: "AI_DRAFT" } }),
    prisma.comment.count(),
  ]);
  return { games, updatesLast24h, drafts, comments };
}

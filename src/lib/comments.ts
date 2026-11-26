import { isUniqueViolation, prisma } from "@/lib/db";

export const MAX_COMMENT = 1000;
const COOLDOWN_MS = 10_000;

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

export async function addComment({
  userId,
  updateId,
  body,
  parentId,
  now = new Date(),
}: {
  userId: string;
  updateId: string;
  body: string;
  parentId?: string | null;
  now?: Date;
}): Promise<Result<{ id: string }>> {
  const text = body.trim();
  if (!text) return { ok: false, error: "اكتب تعليقك أول" };
  if (text.length > MAX_COMMENT) return { ok: false, error: `التعليق أطول من ${MAX_COMMENT} حرف` };

  const update = await prisma.update.findUnique({ where: { id: updateId }, select: { id: true } });
  if (!update) return { ok: false, error: "التحديث غير موجود" };

  // الردود مستوى واحد: الرد على رد ينربط بالتعليق الأصلي
  let parent: string | null = null;
  if (parentId) {
    const p = await prisma.comment.findUnique({ where: { id: parentId }, select: { updateId: true, parentId: true } });
    if (!p || p.updateId !== updateId) return { ok: false, error: "التعليق اللي ترد عليه غير موجود" };
    parent = p.parentId ?? parentId;
  }

  // فحص وتحديث بخطوة وحدة: ينجح فقط لو آخر تعليق قبل ١٠ ثواني أو أكثر.
  // لو وصلت طلبات كثيرة بنفس اللحظة، واحد بس يقدر يحدّث الصف والباقي يرجع 0.
  const claimed = await prisma.user.updateMany({
    where: {
      id: userId,
      OR: [{ lastCommentAt: null }, { lastCommentAt: { lte: new Date(now.getTime() - COOLDOWN_MS) } }],
    },
    data: { lastCommentAt: now },
  });
  if (claimed.count === 0) return { ok: false, error: "استنى كم ثواني قبل التعليق الجاي" };

  const c = await prisma.comment.create({ data: { userId, updateId, body: text, parentId: parent, createdAt: now } });
  return { ok: true, id: c.id };
}

export async function deleteComment({ userId, role, commentId }: { userId: string; role: string; commentId: string }): Promise<Result> {
  const c = await prisma.comment.findUnique({ where: { id: commentId }, select: { userId: true } });
  if (!c) return { ok: false, error: "التعليق غير موجود" };
  if (c.userId !== userId && role !== "ADMIN") return { ok: false, error: "ما تقدر تحذف تعليق غيرك" };
  await prisma.comment.delete({ where: { id: commentId } });
  return { ok: true };
}

export async function toggleLike({ userId, commentId }: { userId: string; commentId: string }): Promise<Result<{ liked: boolean }>> {
  const c = await prisma.comment.findUnique({ where: { id: commentId }, select: { userId: true } });
  if (!c) return { ok: false, error: "التعليق غير موجود" };
  if (c.userId === userId) return { ok: false, error: "ما تقدر تعجب بتعليقك" };
  // آمن مع الضغط المزدوج: الحذف ما يطيح لو انحذف قبل، والإضافة المكررة تنحسب "معجب"
  if (await prisma.commentLike.findUnique({ where: { userId_commentId: { userId, commentId } } })) {
    await prisma.commentLike.deleteMany({ where: { userId, commentId } });
    return { ok: true, liked: false };
  }
  try {
    await prisma.commentLike.create({ data: { userId, commentId } });
  } catch (e) {
    if (!isUniqueViolation(e)) throw e;
  }
  return { ok: true, liked: true };
}

export type CommentView = {
  id: string;
  body: string;
  createdAt: Date;
  user: { id: string; name: string };
  likeCount: number;
  likedByMe: boolean;
};
export type CommentThread = CommentView & { replies: CommentView[] };

/** التعليقات: الأكثر إعجاباً ثم الأحدث، والردود تحت كل تعليق من الأقدم للأحدث */
export async function getComments(updateId: string, viewerId: string | null): Promise<CommentThread[]> {
  const select = {
    id: true,
    body: true,
    createdAt: true,
    user: { select: { id: true, name: true } },
    _count: { select: { likes: true } },
    likes: { where: { userId: viewerId ?? "" }, select: { userId: true } },
  } as const;
  const rows = await prisma.comment.findMany({
    where: { updateId, parentId: null },
    select: { ...select, replies: { select, orderBy: { createdAt: "asc" } } },
  });
  const view = (c: (typeof rows)[number] | (typeof rows)[number]["replies"][number]): CommentView => ({
    id: c.id,
    body: c.body,
    createdAt: c.createdAt,
    user: c.user,
    likeCount: c._count.likes,
    likedByMe: c.likes.length > 0,
  });
  return rows
    .map((c) => ({ ...view(c), replies: c.replies.map(view) }))
    .sort((a, b) => b.likeCount - a.likeCount || b.createdAt.getTime() - a.createdAt.getTime());
}

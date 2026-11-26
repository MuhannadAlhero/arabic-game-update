"use server";

import { refresh } from "next/cache";
import { getActionUser as getCurrentUser } from "@/lib/auth/current";
import { addComment, deleteComment, toggleLike } from "@/lib/comments";

export type CommentFormState = { error?: string; sent?: number; body?: string; tries?: number };

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "");

export async function addCommentAction(prev: CommentFormState, fd: FormData): Promise<CommentFormState> {
  const tries = (prev.tries ?? 0) + 1;
  const user = await getCurrentUser();
  // نرجّع النص مع الخطأ عشان ما ينمسح من الخانة (React يمسح النموذج بعد كل إرسال)
  if (!user) return { error: "سجّل دخول عشان تعلّق", body: str(fd, "body"), tries, sent: prev.sent };
  const r = await addComment({
    userId: user.id,
    updateId: str(fd, "updateId"),
    body: str(fd, "body"),
    parentId: str(fd, "parentId") || null,
  });
  if (!r.ok) return { error: r.error, body: str(fd, "body"), tries, sent: prev.sent };
  refresh();
  return { sent: (prev.sent ?? 0) + 1, tries };
}

export async function deleteCommentAction(fd: FormData) {
  const user = await getCurrentUser();
  if (!user) return;
  await deleteComment({ userId: user.id, role: user.role, commentId: str(fd, "commentId") });
  refresh();
}

export async function toggleLikeAction(fd: FormData) {
  const user = await getCurrentUser();
  if (!user) return;
  await toggleLike({ userId: user.id, commentId: str(fd, "commentId") });
  refresh();
}

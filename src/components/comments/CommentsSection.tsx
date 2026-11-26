import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/current";
import { getComments, type CommentView } from "@/lib/comments";
import { timeAgoAr } from "@/lib/format";
import { SectionTitle } from "../Section";
import { CommentComposer } from "./CommentComposer";
import { CommentItem, type CommentData } from "./CommentItem";

/** قسم النقاش أسفل صفحة التحديث */
export async function CommentsSection({ updateId }: { updateId: string }) {
  const user = await getCurrentUser();
  const threads = await getComments(updateId, user?.id ?? null);
  const now = new Date();
  const loginHref = `/login?next=${encodeURIComponent(`/updates/${updateId}`)}`;
  const total = threads.reduce((n, t) => n + 1 + t.replies.length, 0);

  const toData = (c: CommentView): CommentData => ({
    id: c.id,
    body: c.body,
    timeAgo: timeAgoAr(c.createdAt, now),
    userName: c.user.name,
    likeCount: c.likeCount,
    likedByMe: c.likedByMe,
    canLike: !!user && user.id !== c.user.id,
    canDelete: !!user && (user.id === c.user.id || user.role === "ADMIN"),
  });

  return (
    <section id="comments" className="scroll-mt-20">
      <SectionTitle icon={MessageCircle} note={`${total.toLocaleString("ar")} تعليق`}>النقاش</SectionTitle>
      <div className="rounded-2xl border border-line bg-panel p-4">
        {user ? (
          <CommentComposer updateId={updateId} />
        ) : (
          <div className="rounded-[10px] border border-dashed border-line p-4 text-center text-sm text-muted">
            <Link href={loginHref} className="font-bold text-accent hover:underline">سجّل دخول</Link> أو{" "}
            <Link href={`/signup?next=${encodeURIComponent(`/updates/${updateId}`)}`} className="font-bold text-accent hover:underline">
              سوّ حساب
            </Link>{" "}
            عشان تعلّق وتتناقش
          </div>
        )}
        <div className="mt-3">
          {threads.length === 0 && <p className="py-4 text-center text-muted">ما فيه تعليقات للحين — كن أول واحد يعلّق</p>}
          {threads.map((t) => (
            <CommentItem
              key={t.id}
              c={toData(t)}
              replies={t.replies.map(toData)}
              updateId={updateId}
              loggedIn={!!user}
              loginHref={loginHref}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

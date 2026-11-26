"use client";

import { ThumbsUp } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { deleteCommentAction, toggleLikeAction } from "@/app/actions/comments";
import { CommentComposer } from "./CommentComposer";

export type CommentData = {
  id: string;
  body: string;
  timeAgo: string;
  userName: string;
  likeCount: number;
  likedByMe: boolean;
  canLike: boolean;
  canDelete: boolean;
};

const colors = ["#4ade80", "#38bdf8", "#c084fc", "#fbbf24", "#f87171"];
const colorFor = (name: string) => colors[[...name].reduce((s, ch) => s + ch.charCodeAt(0), 0) % colors.length];

function Body({ c, small }: { c: CommentData; small?: boolean }) {
  return (
    <>
      <div className="flex items-baseline gap-2">
        <b className={small ? "text-sm" : ""}>{c.userName}</b>
        <span className="text-xs text-muted">{c.timeAgo}</span>
      </div>
      <p dir="auto" className="whitespace-pre-wrap break-words text-start">{c.body}</p>
    </>
  );
}

function Actions({ c, onReply, loginHref }: { c: CommentData; onReply?: () => void; loginHref: string | null }) {
  return (
    <div className="mt-1 flex items-center gap-3 text-sm text-muted">
      {c.canLike ? (
        <form action={toggleLikeAction}>
          <input type="hidden" name="commentId" value={c.id} />
          <button
            type="submit"
            aria-pressed={c.likedByMe}
            className={`flex items-center gap-1 rounded-md px-1.5 transition-colors hover:text-accent ${c.likedByMe ? "font-bold text-accent" : ""}`}
          >
            <ThumbsUp className={`size-4 ${c.likedByMe ? "fill-accent/30" : ""}`} aria-hidden="true" /> <span>{c.likeCount || ""}</span>
            <span className="sr-only">{c.likedByMe ? "إلغاء الإعجاب" : "إعجاب"}</span>
          </button>
        </form>
      ) : loginHref ? (
        <Link href={loginHref} className="flex items-center gap-1 px-1.5 hover:text-accent"><ThumbsUp className="size-4" aria-hidden="true" /> {c.likeCount || ""}<span className="sr-only">إعجاب</span></Link>
      ) : (
        <span className="flex items-center gap-1 px-1.5"><ThumbsUp className="size-4" aria-hidden="true" /> {c.likeCount || ""}</span>
      )}
      {onReply && (
        <button type="button" onClick={onReply} className="hover:text-accent">رد</button>
      )}
      {c.canDelete && (
        <form
          action={deleteCommentAction}
          onSubmit={(e) => {
            if (!confirm("متأكد تبي تحذف التعليق؟")) e.preventDefault();
          }}
        >
          <input type="hidden" name="commentId" value={c.id} />
          <button type="submit" className="hover:text-hot">حذف</button>
        </form>
      )}
    </div>
  );
}

/** تعليق مع ردوده وزر "رد" يفتح خانة الرد تحته */
export function CommentItem({
  c,
  replies,
  updateId,
  loggedIn,
  loginHref,
}: {
  c: CommentData;
  replies: CommentData[];
  updateId: string;
  loggedIn: boolean;
  loginHref: string;
}) {
  const [replying, setReplying] = useState(false);
  const close = useCallback(() => setReplying(false), []);
  const onReply = loggedIn ? () => setReplying((v) => !v) : undefined;

  return (
    <div className="rise flex gap-3 border-t border-line py-4 first:border-t-0">
      <div className="grid size-9 flex-none place-items-center rounded-full font-bold text-black" style={{ background: colorFor(c.userName) }} aria-hidden="true">
        {c.userName.charAt(0)}
      </div>
      <div className="min-w-0 flex-1">
        <Body c={c} />
        <Actions c={c} onReply={onReply} loginHref={loggedIn ? null : loginHref} />

        {replies.length > 0 && (
          <div className="mt-3 space-y-3 border-s-2 border-line ps-4">
            {replies.map((r) => (
              <div key={r.id} className="flex gap-2.5">
                <div className="grid size-7 flex-none place-items-center rounded-full text-sm font-bold text-black" style={{ background: colorFor(r.userName) }} aria-hidden="true">
                  {r.userName.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <Body c={r} small />
                  <Actions c={r} onReply={onReply} loginHref={loggedIn ? null : loginHref} />
                </div>
              </div>
            ))}
          </div>
        )}

        {replying && (
          <div className="mt-3">
            <CommentComposer updateId={updateId} parentId={c.id} placeholder={`رد على ${c.userName}…`} autoFocus onSent={close} />
          </div>
        )}
      </div>
    </div>
  );
}

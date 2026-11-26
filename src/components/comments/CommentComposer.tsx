"use client";

import { useActionState, useEffect, useRef } from "react";
import { addCommentAction, type CommentFormState } from "@/app/actions/comments";

const MAX = 1000;

/** خانة كتابة تعليق أو رد. تنمسح بعد ما ينرسل */
export function CommentComposer({
  updateId,
  parentId,
  placeholder = "وش رأيك في التحديث؟",
  autoFocus = false,
  onSent,
}: {
  updateId: string;
  parentId?: string;
  placeholder?: string;
  autoFocus?: boolean;
  onSent?: () => void;
}) {
  const [state, action, pending] = useActionState<CommentFormState, FormData>(addCommentAction, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.sent) {
      formRef.current?.reset();
      onSent?.();
    }
  }, [state.sent, onSent]);

  return (
    <form ref={formRef} action={action} className="space-y-2">
      <input type="hidden" name="updateId" value={updateId} />
      {parentId && <input type="hidden" name="parentId" value={parentId} />}
      <textarea
        name="body"
        key={state.tries ?? 0}
        defaultValue={state.body}
        required
        maxLength={MAX}
        rows={parentId ? 2 : 3}
        placeholder={placeholder}
        autoFocus={autoFocus}
        aria-label={parentId ? "اكتب ردك" : "اكتب تعليقك"}
        className="w-full resize-y rounded-[10px] border border-line bg-bg p-3 text-ink transition-shadow placeholder:text-muted focus:border-accent focus:shadow-[0_0_0_3px_rgba(74,222,128,0.2)] focus:outline-none"
      />
      <div className="flex items-center justify-between gap-3">
        <span role="status" className="text-sm text-hot">{state.error}</span>
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-[10px] bg-accent px-5 py-2 text-sm font-bold text-[#06210f] transition-transform hover:scale-105 disabled:opacity-60"
        >
          {pending ? "لحظة…" : parentId ? "رد" : "نشر"}
        </button>
      </div>
    </form>
  );
}

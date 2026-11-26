import Link from "next/link";
import { Suspense } from "react";
import { adminDeleteCommentAction } from "@/app/actions/admin";
import { AdminShell, btnDanger } from "@/components/admin/AdminShell";
import { ConfirmForm } from "@/components/admin/ConfirmButton";
import { PageSkeleton } from "@/components/Skeletons";
import { listCommentsAdmin } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/auth/require";
import { timeAgoAr } from "@/lib/format";

export const metadata = { title: "التعليقات — لوحة التحكم", robots: { index: false } };

export default function AdminCommentsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  await requireAdminPage("/admin/comments");
  const now = new Date();
  const comments = await listCommentsAdmin(100);

  return (
    <AdminShell active="comments" title="آخر التعليقات">
      <div className="space-y-2">
        {comments.map((c) => (
          <div key={c.id} className="flex gap-3 rounded-xl border border-line bg-panel p-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-2 text-sm">
                <b>{c.user.name}</b>
                <span className="text-xs text-muted" dir="ltr">{c.user.email}</span>
                <span className="text-xs text-muted">· {timeAgoAr(c.createdAt, now)}</span>
                {c.parentId && <span className="rounded bg-panel2 px-1.5 text-xs text-muted">رد</span>}
              </div>
              <p dir="auto" className="my-1 whitespace-pre-wrap break-words text-start">{c.body}</p>
              <div className="text-xs text-muted">
                على{" "}
                <Link href={`/updates/${c.update.id}#comments`} className="text-accent hover:underline">
                  {c.update.game.name} — <span dir="auto">{c.update.title}</span>
                </Link>
                {" · "}{c._count.likes} إعجاب · {c._count.replies} رد
              </div>
            </div>
            <ConfirmForm
              action={adminDeleteCommentAction}
              fields={{ commentId: c.id }}
              message="متأكد تبي تحذف التعليق؟ بتنحذف ردوده معه."
              label="حذف"
              className={`${btnDanger} self-start`}
            />
          </div>
        ))}
        {comments.length === 0 && <p className="rounded-xl border border-line bg-panel p-6 text-center text-muted">ما فيه تعليقات للحين.</p>}
      </div>
    </AdminShell>
  );
}

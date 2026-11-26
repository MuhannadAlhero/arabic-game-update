import { Suspense } from "react";
import { setRoleAction } from "@/app/actions/admin";
import { AdminShell, btnGhost } from "@/components/admin/AdminShell";
import { ConfirmForm } from "@/components/admin/ConfirmButton";
import { PageSkeleton } from "@/components/Skeletons";
import { listUsersAdmin } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/auth/require";
import { timeAgoAr } from "@/lib/format";

export const metadata = { title: "المستخدمين — لوحة التحكم", robots: { index: false } };

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const me = await requireAdminPage("/admin/users");
  const now = new Date();
  const users = await listUsersAdmin();

  return (
    <AdminShell active="users" title="👥 المستخدمين">
      <div className="overflow-x-auto rounded-2xl border border-line bg-panel">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="text-muted">
              {["الاسم", "الإيميل", "الصلاحية", "تعليقات", "يتابع", "سجّل", ""].map((h) => (
                <th key={h} className="border-b border-line p-2.5 text-start font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td className="border-b border-line p-2.5 font-bold">{u.name}{u.id === me.id && <span className="ms-1 text-xs text-muted">(أنت)</span>}</td>
                <td className="border-b border-line p-2.5 text-muted" dir="ltr">{u.email}</td>
                <td className="border-b border-line p-2.5">
                  {u.role === "ADMIN" ? <span className="rounded-md bg-accent/15 px-2 py-0.5 text-xs font-bold text-accent">أدمن</span> : <span className="text-xs text-muted">مستخدم</span>}
                </td>
                <td className="border-b border-line p-2.5">{u._count.comments.toLocaleString("ar")}</td>
                <td className="border-b border-line p-2.5">{u._count.follows.toLocaleString("ar")}</td>
                <td className="border-b border-line p-2.5 whitespace-nowrap text-muted">{timeAgoAr(u.createdAt, now)}</td>
                <td className="border-b border-line p-2.5">
                  {u.id !== me.id && (
                    <ConfirmForm
                      action={setRoleAction}
                      fields={{ userId: u.id, role: u.role === "ADMIN" ? "USER" : "ADMIN" }}
                      message={u.role === "ADMIN" ? `تشيل صلاحية الأدمن من ${u.name}؟` : `تعطي ${u.name} صلاحية الأدمن؟ بيقدر يعدّل ويحذف كل شي.`}
                      label={u.role === "ADMIN" ? "شيل الأدمن" : "خلّه أدمن"}
                      className={`${btnGhost} whitespace-nowrap py-1`}
                    />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { UpdateForm } from "@/components/admin/UpdateForm";
import { PageSkeleton } from "@/components/Skeletons";
import { requireAdminPage } from "@/lib/auth/require";
import { prisma } from "@/lib/db";

export const metadata = { title: "تحديث يدوي — لوحة التحكم", robots: { index: false } };

export default function NewUpdatePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  await requireAdminPage("/admin/updates/new");
  const games = await prisma.game.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <AdminShell active="new-update" title="＋ تحديث يدوي">
      <p className="mb-4 text-sm text-muted">
        للتحديثات القادمة المعلن عنها (مع عدّاد تنازلي)، أو لأخبار الألعاب اللي مو على Steam.
      </p>
      <UpdateForm
        games={games}
        initial={{
          source: "MANUAL",
          gameId: "",
          title: "",
          publishedAtIso: null,
          isUpcoming: true,
          category: "SEASON",
          size: "MAJOR",
          summaryAr: "",
          originalText: "",
          sourceUrl: "",
          imageUrl: "",
        }}
      />
    </AdminShell>
  );
}

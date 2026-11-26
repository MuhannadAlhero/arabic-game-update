import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteUpdateAction } from "@/app/actions/admin";
import { AdminShell, btnDanger, btnGhost } from "@/components/admin/AdminShell";
import { ConfirmForm } from "@/components/admin/ConfirmButton";
import { UpdateForm } from "@/components/admin/UpdateForm";
import { PatchNotes } from "@/components/PatchNotes";
import { PageSkeleton } from "@/components/Skeletons";
import { requireAdminPage } from "@/lib/auth/require";
import { prisma } from "@/lib/db";

export const metadata = { title: "تعديل تحديث — لوحة التحكم", robots: { index: false } };

export default function EditUpdatePage({ params }: PageProps<"/admin/updates/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdminPage(`/admin/updates/${id}`);
  const [u, games] = await Promise.all([
    prisma.update.findUnique({ where: { id }, include: { game: { select: { name: true } } } }),
    prisma.game.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!u) notFound();
  const steam = u.source === "STEAM";

  return (
    <AdminShell
      active="updates"
      title={u.game.name}
      editing
      actions={
        <>
          <Link href={`/updates/${u.id}`} className={btnGhost}>عرض في الموقع ↗</Link>
          {!steam && (
            <ConfirmForm
              action={deleteUpdateAction}
              fields={{ id: u.id }}
              message="متأكد تبي تحذف التحديث؟ بتنحذف تعليقاته معه."
              label="حذف"
              className={btnDanger}
            />
          )}
        </>
      }
    >
      <UpdateForm
        games={games}
        initial={{
          id: u.id,
          source: steam ? "STEAM" : "MANUAL",
          gameId: u.gameId,
          title: u.title,
          publishedAtIso: u.publishedAt.toISOString(),
          isUpcoming: u.isUpcoming,
          category: u.category,
          size: u.size,
          summaryAr: u.summaryAr ?? "",
          originalText: u.originalText,
          sourceUrl: u.sourceUrl ?? "",
          imageUrl: u.imageUrl ?? "",
        }}
      />
      {steam && (
        <details className="mt-6 rounded-2xl border border-line bg-panel p-5">
          <summary className="cursor-pointer font-bold">النص الرسمي من Steam (للرجوع له وأنت تكتب الملخص)</summary>
          <div className="mt-4">
            <PatchNotes raw={u.originalText} />
          </div>
        </details>
      )}
    </AdminShell>
  );
}

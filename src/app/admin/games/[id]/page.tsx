import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteGameAction } from "@/app/actions/admin";
import { AdminShell, btnDanger, btnGhost } from "@/components/admin/AdminShell";
import { ConfirmForm } from "@/components/admin/ConfirmButton";
import { GameForm } from "@/components/admin/GameForm";
import { PageSkeleton } from "@/components/Skeletons";
import { requireAdminPage } from "@/lib/auth/require";
import { prisma } from "@/lib/db";

export const metadata = { title: "تعديل لعبة — لوحة التحكم", robots: { index: false } };

export default function EditGamePage({ params }: PageProps<"/admin/games/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdminPage(`/admin/games/${id}`);
  const g = await prisma.game.findUnique({ where: { id }, include: { _count: { select: { updates: true } } } });
  if (!g) notFound();

  return (
    <AdminShell
      active="games"
      title={g.name}
      editing
      actions={
        <>
          <Link href={`/games/${g.slug}`} className={btnGhost}>عرض في الموقع ↗</Link>
          <ConfirmForm
            action={deleteGameAction}
            fields={{ id: g.id }}
            message={`متأكد تبي تحذف ${g.name}؟ بتنحذف معها ${g._count.updates} تحديث وكل تعليقاتها، وما تقدر ترجعها.`}
            label="حذف اللعبة"
            className={btnDanger}
          />
        </>
      }
    >
      <GameForm
        initial={{
          id: g.id,
          name: g.name,
          slug: g.slug,
          steamAppId: g.steamAppId ? String(g.steamAppId) : "",
          genre: g.genre,
          aliases: g.aliases,
          cover: g.cover,
          imageUrl: g.imageUrl ?? "",
        }}
      />
    </AdminShell>
  );
}

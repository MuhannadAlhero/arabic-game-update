import Link from "next/link";
import { Suspense } from "react";
import { AdminShell, btn } from "@/components/admin/AdminShell";
import { GameImage } from "@/components/GameImage";
import { PageSkeleton } from "@/components/Skeletons";
import { SourceTag } from "@/components/Tags";
import { requireAdminPage } from "@/lib/auth/require";
import { coverClass } from "@/lib/covers";
import { prisma } from "@/lib/db";
import { gameArt } from "@/lib/images";

export const metadata = { title: "الألعاب — لوحة التحكم", robots: { index: false } };

export default function AdminGamesPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  await requireAdminPage("/admin/games");
  const games = await prisma.game.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { updates: true, follows: true } } },
  });

  return (
    <AdminShell active="games" title="🎮 الألعاب" actions={<Link href="/admin/games/new" className={btn}>＋ لعبة جديدة</Link>}>
      <div className="space-y-2">
        {games.map((g) => (
          <Link key={g.id} href={`/admin/games/${g.id}`} className="flex items-center gap-3 rounded-xl border border-line bg-panel p-2.5 transition-colors hover:border-accent">
            <div className={`relative h-12 w-24 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br ${coverClass(g.cover)}`}>
              <GameImage src={gameArt(g)?.card ?? null} alt="" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-bold">{g.name}</div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                <SourceTag source={g.steamAppId ? "STEAM" : "MANUAL"} />
                <span>{g.genre}</span>
                <span dir="ltr">/{g.slug}</span>
              </div>
            </div>
            <div className="text-start text-xs text-muted">
              <div>{g._count.updates.toLocaleString("ar")} تحديث</div>
              <div>{g._count.follows.toLocaleString("ar")} متابع</div>
            </div>
          </Link>
        ))}
      </div>
    </AdminShell>
  );
}

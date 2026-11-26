import { coverClass } from "@/lib/covers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { Loading, SectionTitle } from "@/components/Section";
import { SizeTag, SourceTag } from "@/components/Tags";
import { daysUntil, timeAgoAr } from "@/lib/format";
import { getGameBySlug } from "@/lib/queries";

export default function GamePage({ params }: PageProps<"/games/[slug]">) {
  return (
    <Suspense fallback={<Loading />}>
      <GameContent params={params} />
    </Suspense>
  );
}

async function GameContent({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  if (!game) notFound();
  const now = new Date();
  const last = game.updates.find((u) => u.publishedAt <= now);

  return (
    <>
      <div className={`flex flex-wrap items-end gap-5 rounded-2xl bg-gradient-to-br p-6 ${coverClass(game.cover)}`}>
        <div className="flex-1">
          <div className="flex items-center gap-2 text-[13px] text-gray-300">
            <SourceTag source={game.steamAppId ? "STEAM" : "MANUAL"} />
            <span>{game.genre}</span>
          </div>
          <h1 className="text-3xl font-bold">{game.name}</h1>
          <div className="text-[13px] text-gray-300">
            {last && <>آخر تحديث: {timeAgoAr(last.publishedAt, now)} · </>}
            {game.updates.length.toLocaleString("ar")} تحديث مسجّل · {game._count.follows.toLocaleString("ar")} متابع
          </div>
        </div>
        <span
          className="rounded-[10px] bg-accent px-4 py-2 text-sm font-bold text-[#06210f] opacity-60"
          title="قريباً مع الحسابات"
        >
          ★ تابع اللعبة
        </span>
      </div>

      <SectionTitle>التحديثات</SectionTitle>
      {game.updates.length === 0 && <p className="text-muted">ما فيه تحديثات لهذي اللعبة للحين.</p>}
      <div className="ms-1.5 border-s-2 border-line ps-4">
        {game.updates.map((u) => {
          const future = u.publishedAt > now;
          return (
            <Link
              key={u.id}
              href={`/updates/${u.id}`}
              className="relative mb-3 block rounded-xl border border-line bg-panel p-3.5 hover:border-accent"
            >
              <span
                className={`absolute -start-[26px] top-5 size-3 rounded-full border-[3px] border-bg ${future ? "bg-warn" : "bg-accent"}`}
              />
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
                {future ? (
                  <span className="rounded-md border border-[#5a4714] px-2 text-xs text-warn">
                    قادم {timeAgoAr(u.publishedAt, now)}
                  </span>
                ) : (
                  <SizeTag size={u.size} />
                )}
                <SourceTag source={u.source} />
                {!future && <span>{timeAgoAr(u.publishedAt, now)}</span>}
              </div>
              <div className="font-medium">{u.title}</div>
              <div className="text-[13px] text-muted">
                💬 {u._count.comments} تعليق
                {future && <> · باقي {daysUntil(u.publishedAt, now).toLocaleString("ar")} يوم</>}
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}

import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { CategoryTag, HotBadge, NewBadge } from "@/components/Badges";
import { Countdown } from "@/components/Countdown";
import { FollowButton } from "@/components/FollowButton";
import { GameBanner } from "@/components/GameBanner";
import { SectionTitle } from "@/components/Section";
import { PageSkeleton } from "@/components/Skeletons";
import { SourceTag } from "@/components/Tags";
import { isHot, isNew } from "@/lib/badges";
import { parseBBCode, toPlainText } from "@/lib/bbcode";
import { coverGlow } from "@/lib/covers";
import { timeAgoAr } from "@/lib/format";
import { getGameBySlug } from "@/lib/queries";

export default function GamePage({ params }: PageProps<"/games/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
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
  const released = game.updates.filter((u) => u.publishedAt <= now).length;

  return (
    <>
      <GameBanner game={game}>
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-[13px] text-gray-300">
              <SourceTag source={game.steamAppId ? "STEAM" : "MANUAL"} />
              <span>{game.genre}</span>
            </div>
            <h1 className="text-3xl font-bold">{game.name}</h1>
            <div className="text-[13px] text-gray-300">
              {last && <>آخر تحديث: {timeAgoAr(last.publishedAt, now)} · </>}
              {released.toLocaleString("ar")} تحديث منشور · {game._count.follows.toLocaleString("ar")} متابع
            </div>
          </div>
          <Suspense fallback={<div className="skeleton h-9 w-32 rounded-[10px]" />}>
            <FollowButton gameId={game.id} back={`/games/${game.slug}`} />
          </Suspense>
        </div>
      </GameBanner>

      <SectionTitle>التحديثات</SectionTitle>
      {game.updates.length === 0 && <p className="text-muted">ما فيه تحديثات لهذي اللعبة للحين.</p>}
      <div className="ms-1.5 border-s-2 border-line ps-4">
        {game.updates.map((u, i) => {
          const future = u.publishedAt > now;
          return (
            <Link
              key={u.id}
              href={`/updates/${u.id}`}
              className="glow-card rise relative mb-3 block rounded-xl border border-line bg-panel p-3.5"
              style={{ "--glow": coverGlow(game.cover), animationDelay: `${Math.min(i, 10) * 70}ms` } as React.CSSProperties}
            >
              <span
                className={`absolute -start-[26px] top-5 size-3 rounded-full border-[3px] border-bg ${future ? "pulse bg-warn text-warn" : "bg-accent"}`}
              />
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
                {future && <span className="rounded-md border border-[#5a4714] px-2 text-xs text-warn">قادم</span>}
                {!future && isNew(u.publishedAt, now) && <NewBadge />}
                <CategoryTag category={u.category} />
                <SourceTag source={u.source} />
                {!future && <span>{timeAgoAr(u.publishedAt, now)}</span>}
              </div>
              <div dir="auto" className="my-1 text-start font-medium">{u.title}</div>
              {!u.summaryAr && (
                <p dir="ltr" className="mb-1.5 line-clamp-2 text-left text-[13px] text-muted">
                  {toPlainText(parseBBCode(u.originalText), 160)}
                </p>
              )}
              {future ? (
                <Countdown target={u.publishedAt.toISOString()} serverNow={now.toISOString()} compact />
              ) : (
                <div className="text-[13px] text-muted">
                  {isHot(u._count.comments) ? <HotBadge count={u._count.comments} /> : <span className="inline-flex items-center gap-1"><MessageCircle className="size-3.5" aria-hidden="true" /> {u._count.comments} تعليق</span>}
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </>
  );
}

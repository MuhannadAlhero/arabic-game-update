import { ScrollText, Sparkles } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { CategoryTag, NewBadge } from "@/components/Badges";
import { CommentsSection } from "@/components/comments/CommentsSection";
import { Countdown } from "@/components/Countdown";
import { FollowButton } from "@/components/FollowButton";
import { GameBanner } from "@/components/GameBanner";
import { SectionTitle } from "@/components/Section";
import { PageSkeleton } from "@/components/Skeletons";
import { PatchNotes } from "@/components/PatchNotes";
import { Summary } from "@/components/Summary";
import { SizeTag, SourceTag } from "@/components/Tags";
import { isNew } from "@/lib/badges";
import { timeAgoAr } from "@/lib/format";
import { getUpdateById } from "@/lib/queries";

export default function UpdatePage({ params }: PageProps<"/updates/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <UpdateContent params={params} />
    </Suspense>
  );
}

async function UpdateContent({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const u = await getUpdateById(id);
  if (!u) notFound();
  const now = new Date();
  const future = u.publishedAt > now;

  return (
    <>
    <GameBanner game={u.game} image={u.imageUrl} tall={false}>
      <div className="text-[13px] text-gray-300">
        <Link href={`/games/${u.game.slug}`} className="hover:text-accent">
          {u.game.name}
        </Link>{" "}
        ← التحديثات
      </div>
      <h1 dir="auto" className="mb-1.5 mt-1 text-start text-2xl font-bold sm:text-3xl">{u.title}</h1>
      <div className="flex flex-wrap items-center gap-2 text-[13px] text-gray-300">
        {!future && isNew(u.publishedAt, now) && <NewBadge />}
        <CategoryTag category={u.category} />
        <SizeTag size={u.size} />
        <SourceTag source={u.source} />
        <span>{future ? `موعده ${timeAgoAr(u.publishedAt, now)}` : `نُشر ${timeAgoAr(u.publishedAt, now)}`}</span>
        {u.sourceUrl && (
          <a href={u.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-accent2">
            المصدر ↗
          </a>
        )}
      </div>
      {future && (
        <div className="mt-3">
          <Countdown target={u.publishedAt.toISOString()} serverNow={now.toISOString()} />
        </div>
      )}
    </GameBanner>
    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <article className="rise min-w-0">

        <div className="rounded-xl border border-[#1e4b66] bg-[#0f1f2b] px-4 py-3.5">
          {u.summaryAr ? (
            <>
              <div className="text-xs text-accent2">
                <Sparkles className="inline size-3.5" aria-hidden="true" /> ملخص عربي {u.summaryStatus === "AI_DRAFT" ? "(مسودة ذكاء اصطناعي)" : "(راجعه فريق الموقع)"}
              </div>
              <Summary text={u.summaryAr} />
            </>
          ) : (
            <div className="flex items-center gap-2 text-muted"><Sparkles className="size-4 shrink-0 text-accent2" aria-hidden="true" /> الملخص العربي جاي قريباً — وتحت تفاصيل التحديث الرسمية كاملة بالصور.</div>
          )}
        </div>

        <SectionTitle
          icon={ScrollText}
          note={
            u.sourceUrl ? (
              <a href={u.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-accent2 hover:underline">
                الإعلان على Steam ↗
              </a>
            ) : undefined
          }
        >
          التفاصيل الرسمية
        </SectionTitle>
        <div className="rounded-2xl border border-line bg-panel p-5">
          <PatchNotes raw={u.originalText} />
        </div>

        <CommentsSection updateId={u.id} />
      </article>

      <aside>
        <div className="rounded-2xl border border-line bg-panel p-4">
          <b>{u.game.name}</b>
          <div className="mt-2.5">
            <Suspense fallback={<div className="skeleton h-9 rounded-[10px]" />}>
              <FollowButton gameId={u.game.id} back={`/updates/${u.id}`} wide />
            </Suspense>
          </div>
          <Link
            href={`/games/${u.game.slug}`}
            className="mt-2 block rounded-[10px] border border-line px-4 py-2 text-center text-sm font-bold hover:border-accent"
          >
            كل تحديثات اللعبة
          </Link>
        </div>
      </aside>
    </div>
    </>
  );
}

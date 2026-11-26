import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { CategoryTag, NewBadge } from "@/components/Badges";
import { Countdown } from "@/components/Countdown";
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

const avatarColors = ["#4ade80", "#38bdf8", "#c084fc", "#fbbf24", "#f87171"];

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
      <h1 dir="auto" className="mb-1.5 mt-1 text-start text-3xl font-bold">{u.title}</h1>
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
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]">
      <article className="rise">

        <div className="rounded-xl border border-[#1e4b66] bg-[#0f1f2b] px-4 py-3.5">
          {u.summaryAr ? (
            <>
              <div className="text-xs text-accent2">
                ✦ ملخص عربي {u.summaryStatus === "AI_DRAFT" ? "(مسودة ذكاء اصطناعي)" : "(راجعه فريق الموقع)"}
              </div>
              <Summary text={u.summaryAr} />
            </>
          ) : (
            <div className="text-muted">✦ الملخص العربي جاي قريباً — وتحت تفاصيل التحديث الرسمية كاملة بالصور.</div>
          )}
        </div>

        <SectionTitle
          note={
            u.sourceUrl ? (
              <a href={u.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-accent2 hover:underline">
                الإعلان على Steam ↗
              </a>
            ) : undefined
          }
        >
          📜 التفاصيل الرسمية
        </SectionTitle>
        <div className="rounded-2xl border border-line bg-panel p-5">
          <PatchNotes raw={u.originalText} />
        </div>

        <SectionTitle note={`${u.comments.length.toLocaleString("ar")} تعليق`}>النقاش</SectionTitle>
        <div className="rounded-2xl border border-line bg-panel p-4">
          <div className="mb-3 rounded-[10px] border border-dashed border-line p-3 text-center text-sm text-muted">
            قريباً: سجّل دخول عشان تعلّق وتتناقش
          </div>
          {u.comments.length === 0 && <p className="text-muted">ما فيه تعليقات للحين.</p>}
          {u.comments.map((c, i) => (
            <div key={c.id} className="flex gap-3 border-t border-line py-3">
              <div
                className="grid size-9 flex-none place-items-center rounded-full font-bold text-black"
                style={{ background: avatarColors[i % avatarColors.length] }}
              >
                {c.user.name.charAt(0)}
              </div>
              <div>
                <b>{c.user.name}</b> <span className="text-[13px] text-muted">· {timeAgoAr(c.createdAt, now)}</span>
                <div>{c.body}</div>
              </div>
            </div>
          ))}
        </div>
      </article>

      <aside>
        <div className="rounded-2xl border border-line bg-panel p-4">
          <b>{u.game.name}</b>
          <Link
            href={`/games/${u.game.slug}`}
            className="mt-2.5 block rounded-[10px] bg-accent px-4 py-2 text-center text-sm font-bold text-[#06210f]"
          >
            كل تحديثات اللعبة
          </Link>
        </div>
      </aside>
    </div>
    </>
  );
}

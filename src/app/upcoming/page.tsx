import { CalendarDays, CalendarX2, Hourglass, Trophy } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { CategoryTag } from "@/components/Badges";
import { Countdown } from "@/components/Countdown";
import { GameImage } from "@/components/GameImage";
import { SectionTitle } from "@/components/Section";
import { CardsSkeleton } from "@/components/Skeletons";
import { UpdateCard } from "@/components/UpdateCard";
import { coverClass, coverGlow } from "@/lib/covers";
import { gameArt } from "@/lib/images";
import { getBigUpdates, getUpcomingUpdates, type UpdateWithGame } from "@/lib/queries";

export const metadata = { title: "التحديثات القادمة" };

export default function UpcomingPage() {
  return (
    <>
      <div className="rise mb-2">
        <h1 className="flex items-center gap-3 text-3xl font-bold">
          <span className="grid size-11 place-items-center rounded-xl bg-warn/10 text-warn ring-1 ring-warn/30" aria-hidden="true">
            <Hourglass className="size-6" />
          </span>
          التحديثات القادمة
        </h1>
        <p className="mt-1 text-muted">المواسم والتحديثات المعلن عنها مع عدّاد تنازلي لموعد نزولها.</p>
      </div>
      <Suspense fallback={<CardsSkeleton count={4} />}>
        <UpcomingContent />
      </Suspense>
    </>
  );
}

function UpcomingCard({ u, now, index }: { u: UpdateWithGame; now: Date; index: number }) {
  const art = gameArt(u.game);
  return (
    <Link
      href={`/updates/${u.id}`}
      className="glow-card rise relative flex min-h-56 flex-col justify-end overflow-hidden rounded-2xl border border-line"
      style={{ "--glow": coverGlow(u.game.cover), animationDelay: `${index * 90}ms` } as React.CSSProperties}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${coverClass(u.game.cover)}`} />
      <div className="zoom absolute inset-0">
        <GameImage src={u.imageUrl ?? art?.hero ?? null} alt="" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
      <div className="relative p-5">
        <div className="text-sm font-bold text-accent">{u.game.name}</div>
        <div dir="auto" className="mb-2 text-start text-xl font-bold">{u.title}</div>
        <div className="mb-3"><CategoryTag category={u.category} /></div>
        <Countdown target={u.publishedAt.toISOString()} serverNow={now.toISOString()} />
      </div>
    </Link>
  );
}

async function UpcomingContent() {
  await connection();
  const now = new Date();
  const [upcoming, big] = await Promise.all([getUpcomingUpdates(20, now), getBigUpdates(12, now)]);

  return (
    <>
      <SectionTitle icon={CalendarDays}>مواعيد معلنة</SectionTitle>
      {upcoming.length ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {upcoming.map((u, i) => (
            <UpcomingCard key={u.id} u={u} now={now} index={i} />
          ))}
        </div>
      ) : (
        <div className="rise rounded-2xl border border-dashed border-line bg-panel p-8 text-center">
          <CalendarX2 className="mx-auto size-10 text-muted" aria-hidden="true" strokeWidth={1.5} />
          <div className="mt-2 font-bold">ما فيه مواعيد معلنة حالياً</div>
          <p className="mt-1 text-sm text-muted">
            أول ما ينعلن موعد موسم أو تحديث جديد، بيطلع هنا مع عدّاد تنازلي لين ينزل.
          </p>
        </div>
      )}

      <SectionTitle icon={Trophy}>آخر المواسم والتحديثات الكبيرة</SectionTitle>
      {big.length ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
          {big.map((u, i) => (
            <UpdateCard key={u.id} u={u} now={now} index={i} />
          ))}
        </div>
      ) : (
        <p className="text-muted">ما فيه تحديثات كبيرة للحين.</p>
      )}
    </>
  );
}

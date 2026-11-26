import { Gamepad2, Hourglass, Star } from "lucide-react";
import { Suspense } from "react";
import { connection } from "next/server";
import { HeroCarousel, type HeroSlide } from "@/components/HeroCarousel";
import { JustInRow } from "@/components/JustInRow";
import { MyGames } from "@/components/MyGames";
import { SectionTitle } from "@/components/Section";
import { HomeSkeleton } from "@/components/Skeletons";
import { UpcomingRow } from "@/components/UpcomingRow";
import { UpdateCard } from "@/components/UpdateCard";
import { isNew } from "@/lib/badges";
import { coverClass } from "@/lib/covers";
import { timeAgoAr } from "@/lib/format";
import { gameArt } from "@/lib/images";
import { getLatestUpdates, getUpcomingUpdates, type UpdateWithGame } from "@/lib/queries";

export default function Home() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}

function toSlide(u: UpdateWithGame, now: Date): HeroSlide {
  const art = gameArt(u.game);
  return {
    id: u.id,
    title: u.title,
    gameName: u.game.name,
    hero: u.imageUrl ?? art?.hero ?? null,
    logo: art?.logo ?? null,
    coverClass: coverClass(u.game.cover),
    category: u.category,
    timeAgo: timeAgoAr(u.publishedAt, now),
    comments: u._count.comments,
    isNew: isNew(u.publishedAt, now),
  };
}

async function HomeContent() {
  await connection();
  const now = new Date();
  const [latest, upcoming] = await Promise.all([getLatestUpdates(20, now), getUpcomingUpdates(4, now)]);
  const majors = latest.filter((u) => u.size === "MAJOR").slice(0, 3);
  const featured = majors.length ? majors : latest.slice(0, 1);
  const featuredIds = new Set(featured.map((u) => u.id));
  const others = latest.filter((u) => !featuredIds.has(u.id));
  // لو ما فيه تحديثات قادمة معلن عنها، العمود الجانبي يعرض "نزل حديثاً" بدل ما يبقى فاضي
  const justIn = upcoming.length ? [] : others.slice(0, 4);
  const rest = others.slice(justIn.length, justIn.length + 12);

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1.6fr_1fr]">
        <HeroCarousel slides={featured.map((u) => toSlide(u, now))} />
        {upcoming.length ? (
          <div id="upcoming" className="flex min-w-0 scroll-mt-20 flex-col gap-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-muted">
              <Hourglass className="size-4 text-warn" aria-hidden="true" /> التحديثات القادمة
            </div>
            {upcoming.map((u, i) => (
              <UpcomingRow key={u.id} u={u} now={now} index={i} />
            ))}
          </div>
        ) : (
          <div id="upcoming" className="flex min-w-0 scroll-mt-20 flex-col gap-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-muted">
              <span className="pulse size-2 rounded-full bg-accent text-accent" aria-hidden="true" /> نزل حديثاً
            </div>
            {justIn.map((u, i) => (
              <JustInRow key={u.id} u={u} now={now} index={i} />
            ))}
          </div>
        )}
      </div>

      <SectionTitle icon={Star}>ألعابي</SectionTitle>
      <Suspense fallback={<div className="skeleton h-20 rounded-2xl" />}>
        <MyGames />
      </Suspense>

      <SectionTitle icon={Gamepad2}>آخر التحديثات</SectionTitle>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
        {rest.map((u, i) => (
          <UpdateCard key={u.id} u={u} now={now} index={i} />
        ))}
      </div>
    </>
  );
}

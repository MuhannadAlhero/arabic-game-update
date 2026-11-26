import { coverClass } from "@/lib/covers";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Loading, SectionTitle } from "@/components/Section";
import { SizeTag, SourceTag } from "@/components/Tags";
import { UpcomingRow } from "@/components/UpcomingRow";
import { UpdateCard } from "@/components/UpdateCard";
import { timeAgoAr } from "@/lib/format";
import { getLatestUpdates, getUpcomingUpdates } from "@/lib/queries";

export default function Home() {
  return (
    <Suspense fallback={<Loading />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  await connection();
  const now = new Date();
  const [latest, upcoming] = await Promise.all([getLatestUpdates(13, now), getUpcomingUpdates(4, now)]);
  const featured = latest.find((u) => u.size === "MAJOR") ?? latest[0];
  const rest = latest.filter((u) => u.id !== featured?.id).slice(0, 12);

  return (
    <>
      <div className="grid gap-4 md:grid-cols-[1.6fr_1fr]">
        {featured ? (
          <Link
            href={`/updates/${featured.id}`}
            className={`flex min-h-64 flex-col justify-end rounded-2xl bg-gradient-to-br p-6 ${coverClass(featured.game.cover)}`}
          >
            <div className="flex flex-wrap items-center gap-2 text-[13px] text-gray-300">
              <SizeTag size={featured.size} />
              <SourceTag source={featured.source} />
              <span>{timeAgoAr(featured.publishedAt, now)}</span>
            </div>
            <h1 className="my-1.5 text-2xl font-bold">
              {featured.game.name} — {featured.title}
            </h1>
            <div className="text-gray-300">💬 {featured._count.comments} تعليق</div>
          </Link>
        ) : (
          <div className="rounded-2xl border border-line bg-panel p-6 text-muted">ما فيه تحديثات للحين.</div>
        )}
        <div id="upcoming" className="flex scroll-mt-4 flex-col gap-2.5">
          <div className="text-sm text-muted">التحديثات القادمة</div>
          {upcoming.length ? (
            upcoming.map((u) => <UpcomingRow key={u.id} u={u} now={now} />)
          ) : (
            <div className="rounded-xl border border-line bg-panel p-4 text-muted">ما فيه تحديثات معلن عنها حالياً.</div>
          )}
        </div>
      </div>

      <SectionTitle note="للمسجّلين — الألعاب اللي تتابعها">ألعابي</SectionTitle>
      <div className="rounded-2xl border border-[#1f4d31] bg-gradient-to-l from-panel to-[#10291a] p-4 text-muted">
        قريباً: سجّل دخول وتابع ألعابك المفضلة عشان تطلع تحديثاتها هنا أول.
      </div>

      <SectionTitle>آخر التحديثات</SectionTitle>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
        {rest.map((u) => (
          <UpdateCard key={u.id} u={u} now={now} />
        ))}
      </div>
    </>
  );
}

import { Suspense } from "react";
import { GameGrid } from "@/components/GameGrid";
import { CardsSkeleton } from "@/components/Skeletons";
import { searchGames } from "@/lib/queries";

export const metadata = { title: "البحث" };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <Suspense fallback={<CardsSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}

async function Results({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
  const games = await searchGames(q);

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">{q ? <>نتائج البحث عن «{q}»</> : "ابحث عن لعبة"}</h1>
      {!q && <p className="text-muted">اكتب اسم اللعبة في خانة البحث فوق، بالعربي أو بالإنجليزي.</p>}
      {q && games.length === 0 && <p className="text-muted">ما لقينا لعبة بهذا الاسم.</p>}
      <GameGrid games={games} />
    </>
  );
}

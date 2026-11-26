import { Suspense } from "react";
import { connection } from "next/server";
import { GameGrid } from "@/components/GameGrid";
import { CardsSkeleton } from "@/components/Skeletons";
import { getAllGames } from "@/lib/queries";

export const metadata = { title: "كل الألعاب" };

export default function GamesPage() {
  return (
    <Suspense fallback={<CardsSkeleton />}>
      <AllGames />
    </Suspense>
  );
}

async function AllGames() {
  await connection();
  const games = await getAllGames();
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">كل الألعاب</h1>
      <GameGrid games={games} />
    </>
  );
}

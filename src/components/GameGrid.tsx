import { coverClass } from "@/lib/covers";
import Link from "next/link";

type GameTile = { id: string; slug: string; name: string; cover: string; genre: string; _count?: { updates: number } };

export function GameGrid({ games }: { games: GameTile[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
      {games.map((g) => (
        <Link
          key={g.id}
          href={`/games/${g.slug}`}
          className="overflow-hidden rounded-2xl border border-line bg-panel hover:border-accent"
        >
          <div className={`flex h-24 items-end bg-gradient-to-br p-2.5 text-lg font-bold ${coverClass(g.cover)}`}>{g.name}</div>
          <div className="px-3.5 py-2 text-[13px] text-muted">
            {g.genre}
            {g._count && <> · {g._count.updates.toLocaleString("ar")} تحديث</>}
          </div>
        </Link>
      ))}
    </div>
  );
}

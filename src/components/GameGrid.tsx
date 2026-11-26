import Link from "next/link";
import { coverClass, coverGlow } from "@/lib/covers";
import { gameArt } from "@/lib/images";
import { GameImage } from "./GameImage";

type GameTile = {
  id: string;
  slug: string;
  name: string;
  cover: string;
  genre: string;
  steamAppId: number | null;
  imageUrl: string | null;
  _count?: { updates: number };
};

export function GameGrid({ games }: { games: GameTile[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
      {games.map((g, i) => (
        <Link
          key={g.id}
          href={`/games/${g.slug}`}
          className="glow-card rise overflow-hidden rounded-2xl border border-line bg-panel"
          style={{ "--glow": coverGlow(g.cover), animationDelay: `${Math.min(i, 12) * 50}ms` } as React.CSSProperties}
        >
          <div className={`relative h-28 overflow-hidden bg-gradient-to-br ${coverClass(g.cover)}`}>
            <div className="zoom absolute inset-0">
              <GameImage src={gameArt(g)?.card ?? null} alt={g.name} />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
            <span className="absolute bottom-2 start-2.5 text-lg font-bold drop-shadow">{g.name}</span>
          </div>
          <div className="px-3.5 py-2 text-[13px] text-muted">
            {g.genre}
            {g._count && <> · {g._count.updates.toLocaleString("ar")} تحديث</>}
          </div>
        </Link>
      ))}
    </div>
  );
}

import Link from "next/link";
import { coverClass, coverGlow } from "@/lib/covers";
import { gameArt } from "@/lib/images";
import type { UpdateWithGame } from "@/lib/queries";
import { CategoryTag } from "./Badges";
import { Countdown } from "./Countdown";
import { GameImage } from "./GameImage";

export function UpcomingRow({ u, now, index = 0 }: { u: UpdateWithGame; now: Date; index?: number }) {
  const art = gameArt(u.game);
  return (
    <Link
      href={`/updates/${u.id}`}
      className="glow-card rise flex items-center gap-3 overflow-hidden rounded-xl border border-line bg-panel p-2.5"
      style={{ "--glow": coverGlow(u.game.cover), animationDelay: `${150 + index * 90}ms` } as React.CSSProperties}
    >
      <div className={`relative size-16 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br ${coverClass(u.game.cover)}`}>
        <div className="zoom absolute inset-0">
          <GameImage src={art?.card ?? null} alt="" />
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium">
          {u.game.name} — {u.title}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <CategoryTag category={u.category} />
          <Countdown target={u.publishedAt.toISOString()} serverNow={now.toISOString()} compact />
        </div>
      </div>
    </Link>
  );
}

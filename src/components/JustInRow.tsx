import Link from "next/link";
import { isNew } from "@/lib/badges";
import { coverClass, coverGlow } from "@/lib/covers";
import { timeAgoAr } from "@/lib/format";
import { gameArt } from "@/lib/images";
import type { UpdateWithGame } from "@/lib/queries";
import { CategoryTag, NewBadge } from "./Badges";
import { GameImage } from "./GameImage";

/** صف صغير لتحديث نزل حديثاً (يُستخدم في العمود الجانبي بالرئيسية) */
export function JustInRow({ u, now, index = 0 }: { u: UpdateWithGame; now: Date; index?: number }) {
  return (
    <Link
      href={`/updates/${u.id}`}
      className="glow-card rise flex items-center gap-3 overflow-hidden rounded-xl border border-line bg-panel p-2.5"
      style={{ "--glow": coverGlow(u.game.cover), animationDelay: `${150 + index * 90}ms` } as React.CSSProperties}
    >
      <div className={`relative size-16 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br ${coverClass(u.game.cover)}`}>
        <div className="zoom absolute inset-0">
          <GameImage src={u.imageUrl ?? gameArt(u.game)?.card ?? null} alt="" />
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-xs font-bold text-accent">{u.game.name}</div>
        <div dir="auto" className="truncate text-start text-sm font-medium">{u.title}</div>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
          {isNew(u.publishedAt, now) && <NewBadge />}
          <CategoryTag category={u.category} />
          <span>{timeAgoAr(u.publishedAt, now)}</span>
        </div>
      </div>
    </Link>
  );
}

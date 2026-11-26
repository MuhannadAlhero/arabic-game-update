import Link from "next/link";
import { isHot, isNew } from "@/lib/badges";
import { coverClass, coverGlow } from "@/lib/covers";
import { timeAgoAr } from "@/lib/format";
import { gameArt } from "@/lib/images";
import type { UpdateWithGame } from "@/lib/queries";
import { CategoryTag, HotBadge, NewBadge } from "./Badges";
import { GameImage } from "./GameImage";
import { SourceTag } from "./Tags";

export function UpdateCard({ u, now, index = 0 }: { u: UpdateWithGame; now: Date; index?: number }) {
  const art = gameArt(u.game);
  return (
    <Link
      href={`/updates/${u.id}`}
      className="glow-card rise overflow-hidden rounded-2xl border border-line bg-panel"
      style={{ "--glow": coverGlow(u.game.cover), animationDelay: `${Math.min(index, 12) * 60}ms` } as React.CSSProperties}
    >
      <div className={`relative h-32 overflow-hidden bg-gradient-to-br ${coverClass(u.game.cover)}`}>
        <div className="zoom absolute inset-0">
          <GameImage src={art?.card ?? null} alt={u.game.name} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
        <div className="absolute inset-x-2.5 bottom-2 flex items-end justify-between gap-2">
          <span className="text-lg font-bold drop-shadow">{u.game.name}</span>
          {isNew(u.publishedAt, now) && <NewBadge />}
        </div>
      </div>
      <div className="px-3.5 py-3">
        <div className="font-medium">{u.title}</div>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[13px] text-muted">
          <CategoryTag category={u.category} />
          <SourceTag source={u.source} />
          <span>{timeAgoAr(u.publishedAt, now)}</span>
          {isHot(u._count.comments) ? <HotBadge count={u._count.comments} /> : <span>· 💬 {u._count.comments}</span>}
        </div>
      </div>
    </Link>
  );
}

import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { isHot, isNew } from "@/lib/badges";
import { parseBBCode, toPlainText } from "@/lib/bbcode";
import { coverClass, coverGlow } from "@/lib/covers";
import { timeAgoAr } from "@/lib/format";
import { gameArt } from "@/lib/images";
import type { UpdateWithGame } from "@/lib/queries";
import { CategoryTag, HotBadge, NewBadge } from "./Badges";
import { GameImage } from "./GameImage";
import { SourceTag } from "./Tags";

export function UpdateCard({ u, now, index = 0 }: { u: UpdateWithGame; now: Date; index?: number }) {
  const art = gameArt(u.game);
  const preview = u.summaryAr ? null : toPlainText(parseBBCode(u.originalText), 120);
  return (
    <Link
      href={`/updates/${u.id}`}
      className="glow-card rise flex flex-col overflow-hidden rounded-2xl border border-line bg-panel"
      style={{ "--glow": coverGlow(u.game.cover), animationDelay: `${Math.min(index, 12) * 60}ms` } as React.CSSProperties}
    >
      <div className={`relative h-36 shrink-0 overflow-hidden bg-gradient-to-br ${coverClass(u.game.cover)}`}>
        <div className="zoom absolute inset-0">
          <GameImage src={u.imageUrl ?? art?.card ?? null} alt={u.game.name} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
        <div className="absolute inset-x-2.5 bottom-2 flex items-end justify-between gap-2">
          <span className="text-lg font-bold drop-shadow">{u.game.name}</span>
          {isNew(u.publishedAt, now) && <NewBadge />}
        </div>
      </div>
      <div className="flex flex-1 flex-col px-3.5 py-3">
        <div dir="auto" className="text-start font-medium">{u.title}</div>
        {preview && (
          <p dir="ltr" className="mt-1 line-clamp-2 text-left text-[13px] text-muted">
            {preview}
          </p>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2 text-[13px] text-muted">
          <CategoryTag category={u.category} />
          <SourceTag source={u.source} />
          <span>{timeAgoAr(u.publishedAt, now)}</span>
          {isHot(u._count.comments) ? <HotBadge count={u._count.comments} /> : u._count.comments > 0 && <span className="inline-flex items-center gap-1"><MessageCircle className="size-3.5" aria-hidden="true" /> {u._count.comments}</span>}
        </div>
      </div>
    </Link>
  );
}

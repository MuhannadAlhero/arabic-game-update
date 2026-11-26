import { coverClass } from "@/lib/covers";
import Link from "next/link";
import { timeAgoAr } from "@/lib/format";
import type { UpdateWithGame } from "@/lib/queries";
import { SourceTag } from "./Tags";

export function UpdateCard({ u, now }: { u: UpdateWithGame; now: Date }) {
  return (
    <Link
      href={`/updates/${u.id}`}
      className="overflow-hidden rounded-2xl border border-line bg-panel transition-colors hover:border-accent"
    >
      <div className={`flex h-28 items-end bg-gradient-to-br p-2.5 text-lg font-bold ${coverClass(u.game.cover)}`}>{u.game.name}</div>
      <div className="px-3.5 py-3">
        <div className="font-medium">{u.title}</div>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[13px] text-muted">
          <SourceTag source={u.source} />
          <span>{timeAgoAr(u.publishedAt, now)}</span>
          <span>· 💬 {u._count.comments}</span>
        </div>
      </div>
    </Link>
  );
}

import Link from "next/link";
import { daysUntil } from "@/lib/format";
import type { UpdateWithGame } from "@/lib/queries";
import { SourceTag } from "./Tags";

export function UpcomingRow({ u, now }: { u: UpdateWithGame; now: Date }) {
  const days = daysUntil(u.publishedAt, now);
  return (
    <Link
      href={`/updates/${u.id}`}
      className="flex items-center gap-3 rounded-xl border border-line bg-panel px-3.5 py-3 hover:border-warn"
    >
      <div className="min-w-16 rounded-[10px] bg-panel2 px-2.5 py-1.5 text-center">
        <b className="block text-xl text-accent2">{days.toLocaleString("ar")}</b>
        <span className="text-[11px] text-muted">{days >= 3 && days <= 10 ? "أيام" : "يوم"}</span>
      </div>
      <div>
        <div className="font-medium">
          {u.game.name} — {u.title}
        </div>
        <div className="mt-1 flex items-center gap-2 text-[13px] text-muted">
          <SourceTag source={u.source} /> قادم
        </div>
      </div>
    </Link>
  );
}

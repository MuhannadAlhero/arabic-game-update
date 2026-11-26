import Link from "next/link";
import { categoryInfo } from "@/lib/badges";
import type { UpdateWithGame } from "@/lib/queries";

/** شريط "عاجل" يمر باستمرار زي قنوات الأخبار. يوقف لما تمر عليه بالماوس. */
export function NewsTicker({ updates }: { updates: UpdateWithGame[] }) {
  if (updates.length === 0) return null;
  const items = updates.map((u) => (
    <Link key={u.id} href={`/updates/${u.id}`} className="flex shrink-0 items-center gap-2 px-6 hover:text-accent" dir="rtl">
      <span aria-hidden="true">{categoryInfo(u.category).icon}</span>
      <b>{u.game.name}</b>
      <span className="text-muted">—</span>
      <span>{u.title}</span>
    </Link>
  ));

  return (
    <div className="flex items-stretch overflow-hidden border-b border-line bg-[#0a0c10] text-sm">
      <div className="z-10 flex shrink-0 items-center gap-2 bg-hot px-4 py-2 font-bold text-black">
        <span className="pulse size-2 rounded-full bg-black" aria-hidden="true" />
        عاجل
      </div>
      <div className="relative flex-1 overflow-hidden" dir="ltr">
        <div className="marquee flex w-max py-2">
          {/* نسختين متتاليتين عشان الحركة تكون بلا انقطاع */}
          <div className="flex">{items}</div>
          <div className="flex" aria-hidden="true">
            {items}
          </div>
        </div>
      </div>
    </div>
  );
}

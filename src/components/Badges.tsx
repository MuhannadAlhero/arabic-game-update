import { Flame, Map, Package, PartyPopper, Scale, Trophy, Wrench, type LucideIcon } from "lucide-react";
import { categoryInfo, type CategoryIconName } from "@/lib/badges";

const CATEGORY_ICONS: Record<CategoryIconName, LucideIcon> = {
  trophy: Trophy,
  scale: Scale,
  wrench: Wrench,
  map: Map,
  party: PartyPopper,
  package: Package,
};

export function CategoryIcon({ category, className = "size-3.5" }: { category: string; className?: string }) {
  const Icon = CATEGORY_ICONS[categoryInfo(category).icon];
  return <Icon className={className} aria-hidden="true" strokeWidth={2.2} />;
}

export function CategoryTag({ category }: { category: string }) {
  const c = categoryInfo(category);
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border px-2 text-xs ${c.className}`}>
      <CategoryIcon category={category} className="size-3" />
      {c.label}
    </span>
  );
}

export function NewBadge() {
  return <span className="pulse rounded-md bg-accent px-2 text-xs font-bold text-[#06210f]">جديد</span>;
}

export function HotBadge({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-bold text-hot" title="نقاش حار">
      <Flame className="flicker size-3.5 fill-hot/30" aria-hidden="true" />
      {count}
      <span className="sr-only">تعليق — نقاش حار</span>
    </span>
  );
}

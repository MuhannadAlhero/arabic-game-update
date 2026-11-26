import { categoryInfo } from "@/lib/badges";

export function CategoryTag({ category }: { category: string }) {
  const c = categoryInfo(category);
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border px-2 text-xs ${c.className}`}>
      <span aria-hidden="true">{c.icon}</span>
      {c.label}
    </span>
  );
}

export function NewBadge() {
  return (
    <span className="pulse rounded-md bg-accent px-2 text-xs font-bold text-[#06210f]">جديد</span>
  );
}

export function HotBadge({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-bold text-hot" title="نقاش حار">
      <span className="flicker" aria-hidden="true">🔥</span>
      {count}
      <span className="sr-only">تعليق — نقاش حار</span>
    </span>
  );
}

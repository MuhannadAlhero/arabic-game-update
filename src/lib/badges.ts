const HOUR = 3_600_000;

/** نزل خلال آخر ٦ ساعات */
export function isNew(publishedAt: Date, now: Date = new Date()): boolean {
  const age = now.getTime() - publishedAt.getTime();
  return age >= 0 && age < 6 * HOUR;
}

/** نقاش حار: ٣ تعليقات أو أكثر */
export function isHot(commentCount: number): boolean {
  return commentCount >= 3;
}

export type CategoryIconName = "trophy" | "scale" | "wrench" | "map" | "party" | "package";
type CategoryInfo = { label: string; icon: CategoryIconName; className: string };

const categories: Record<string, CategoryInfo> = {
  SEASON: { label: "موسم جديد", icon: "trophy", className: "border-[#5a4714] bg-[#2b2410] text-warn" },
  BALANCE: { label: "توازن", icon: "scale", className: "border-[#1e4b66] bg-[#0f1f2b] text-accent2" },
  PATCH: { label: "إصلاحات", icon: "wrench", className: "border-line bg-panel2 text-muted" },
  EXPANSION: { label: "توسعة", icon: "map", className: "border-[#4a3460] bg-[#221833] text-manual" },
  EVENT: { label: "فعالية", icon: "party", className: "border-[#1f4d31] bg-[#10291a] text-accent" },
  GENERAL: { label: "تحديث", icon: "package", className: "border-line bg-panel2 text-ink" },
};

export function categoryInfo(category: string): CategoryInfo {
  return categories[category] ?? categories.GENERAL;
}

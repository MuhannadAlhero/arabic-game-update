// ألوان أغلفة الألعاب المؤقتة (لين تجي صور الألعاب).
// قاعدة البيانات تحفظ المفتاح فقط ("amber")، والكلاسات مكتوبة هنا كاملة
// عشان Tailwind يلقاها وقت البناء — لو انحفظت الكلاسات في قاعدة البيانات بتختفي بصمت.
const COVERS = {
  slate: "from-slate-700 to-gray-900",
  amber: "from-amber-700 to-gray-900",
  red: "from-red-900 to-gray-900",
  rose: "from-rose-800 to-gray-900",
  emerald: "from-emerald-800 to-gray-900",
  purple: "from-purple-800 to-gray-900",
  yellow: "from-yellow-600 to-blue-950",
  blue: "from-blue-800 to-gray-900",
  crimson: "from-red-600 to-gray-900",
} as const;

export type CoverKey = keyof typeof COVERS;
export const COVER_KEYS = Object.keys(COVERS) as CoverKey[];

export function coverClass(key: string): string {
  return key in COVERS ? COVERS[key as CoverKey] : COVERS.slate;
}

// لون التوهّج حول البطاقة لما تمر عليها بالماوس
const GLOWS: Record<CoverKey, string> = {
  slate: "#64748b",
  amber: "#f59e0b",
  red: "#ef4444",
  rose: "#f43f5e",
  emerald: "#10b981",
  purple: "#a855f7",
  yellow: "#eab308",
  blue: "#3b82f6",
  crimson: "#dc2626",
};

export function coverGlow(key: string): string {
  return key in GLOWS ? GLOWS[key as CoverKey] : GLOWS.slate;
}

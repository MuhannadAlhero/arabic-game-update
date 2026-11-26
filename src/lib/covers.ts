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

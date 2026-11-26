const base = "rounded-md border px-2 text-xs";

export function SourceTag({ source }: { source: string }) {
  return source === "STEAM" ? (
    <span className={`${base} border-[#2d4a5e] text-steam`}>Steam</span>
  ) : (
    <span className={`${base} border-[#4a3460] text-manual`}>يدوي</span>
  );
}

const sizeLabel: Record<string, string> = { MAJOR: "تحديث كبير", MINOR: "تحديث", PATCH: "إصلاحات" };

export function SizeTag({ size }: { size: string }) {
  if (size !== "MAJOR") return <span className={`${base} border-line text-muted`}>{sizeLabel[size] ?? size}</span>;
  return <span className={`${base} border-[#5a4714] text-warn`}>{sizeLabel.MAJOR}</span>;
}

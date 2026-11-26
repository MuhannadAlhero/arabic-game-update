import type { LucideIcon } from "lucide-react";

/** عنوان قسم مع أيقونة اختيارية داخل مربع ملوّن */
export function SectionTitle({
  children,
  note,
  id,
  icon: Icon,
}: {
  children: React.ReactNode;
  note?: React.ReactNode;
  id?: string;
  icon?: LucideIcon;
}) {
  return (
    <h2 id={id} className="mb-3.5 mt-8 flex scroll-mt-20 items-center gap-2.5 text-xl font-bold">
      {Icon && (
        <span className="grid size-8 place-items-center rounded-lg bg-accent/10 text-accent ring-1 ring-accent/25" aria-hidden="true">
          <Icon className="size-[18px]" strokeWidth={2.2} />
        </span>
      )}
      {children}
      {note && <small className="ms-auto text-sm font-normal text-muted">{note}</small>}
    </h2>
  );
}

export function Loading() {
  return <div className="py-10 text-center text-muted">جاري التحميل…</div>;
}

import Link from "next/link";
import { LayoutDashboard, MessageCircle, Newspaper, PenLine, Plus, Users, Gamepad2, type LucideIcon } from "lucide-react";

const items = [
  { key: "overview", href: "/admin", label: "نظرة عامة", icon: LayoutDashboard },
  { key: "updates", href: "/admin/updates", label: "التحديثات", icon: Newspaper },
  { key: "new-update", href: "/admin/updates/new", label: "تحديث يدوي", icon: Plus },
  { key: "games", href: "/admin/games", label: "الألعاب", icon: Gamepad2 },
  { key: "comments", href: "/admin/comments", label: "التعليقات", icon: MessageCircle },
  { key: "users", href: "/admin/users", label: "المستخدمين", icon: Users },
] as const satisfies readonly { key: string; href: string; label: string; icon: LucideIcon }[];

export type AdminSection = (typeof items)[number]["key"];

/** إطار لوحة التحكم: قائمة جانبية + عنوان الصفحة */
export function AdminShell({
  active,
  title,
  actions,
  children,
  editing = false,
}: {
  active: AdminSection;
  title: string;
  actions?: React.ReactNode;
  /** صفحة تعديل: أيقونة قلم بدل أيقونة القسم */
  editing?: boolean;
  children: React.ReactNode;
}) {
  const TitleIcon = editing ? PenLine : (items.find((i) => i.key === active)?.icon ?? LayoutDashboard);
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-[210px_minmax(0,1fr)]">
      <aside className="flex flex-row flex-wrap gap-1 md:sticky md:top-24 md:flex-col md:self-start">
        {items.map((i) => (
          <Link
            key={i.key}
            href={i.href}
            aria-current={i.key === active ? "page" : undefined}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
              i.key === active ? "bg-accent/15 font-bold text-accent" : "text-muted hover:bg-panel2 hover:text-ink"
            }`}
          >
            <i.icon className="size-4" aria-hidden="true" />
            {i.label}
          </Link>
        ))}
      </aside>
      <div className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <h1 className="flex items-center gap-2.5 text-2xl font-bold">
            <span className="grid size-9 place-items-center rounded-lg bg-accent/10 text-accent ring-1 ring-accent/25" aria-hidden="true">
              <TitleIcon className="size-5" />
            </span>
            {title}
          </h1>
          <div className="ms-auto flex flex-wrap gap-2">{actions}</div>
        </div>
        {children}
      </div>
    </div>
  );
}

export const btn = "rounded-[10px] bg-accent px-4 py-2 text-sm font-bold text-[#06210f] transition-transform hover:scale-105 disabled:opacity-60";
export const btnGhost = "rounded-[10px] border border-line px-4 py-2 text-sm transition-colors hover:border-accent";
export const btnDanger = "rounded-[10px] border border-hot/50 px-4 py-2 text-sm text-hot transition-colors hover:bg-hot/10";

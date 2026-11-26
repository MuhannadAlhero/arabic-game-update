import Link from "next/link";

const items = [
  { key: "overview", href: "/admin", label: "📊 نظرة عامة" },
  { key: "updates", href: "/admin/updates", label: "📰 التحديثات" },
  { key: "new-update", href: "/admin/updates/new", label: "＋ تحديث يدوي" },
  { key: "games", href: "/admin/games", label: "🎮 الألعاب" },
  { key: "comments", href: "/admin/comments", label: "💬 التعليقات" },
  { key: "users", href: "/admin/users", label: "👥 المستخدمين" },
] as const;

export type AdminSection = (typeof items)[number]["key"];

/** إطار لوحة التحكم: قائمة جانبية + عنوان الصفحة */
export function AdminShell({
  active,
  title,
  actions,
  children,
}: {
  active: AdminSection;
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-6 md:grid-cols-[210px_1fr]">
      <aside className="flex flex-row flex-wrap gap-1 md:sticky md:top-24 md:flex-col md:self-start">
        {items.map((i) => (
          <Link
            key={i.key}
            href={i.href}
            aria-current={i.key === active ? "page" : undefined}
            className={`rounded-lg px-3 py-2 text-sm transition-colors ${
              i.key === active ? "bg-accent/15 font-bold text-accent" : "text-muted hover:bg-panel2 hover:text-ink"
            }`}
          >
            {i.label}
          </Link>
        ))}
      </aside>
      <div className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold">{title}</h1>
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

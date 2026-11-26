import Link from "next/link";

export function Header() {
  return (
    <header className="flex flex-wrap items-center gap-4 border-b border-line bg-panel px-4 py-3.5 sm:px-7">
      <Link href="/" className="text-xl font-bold">
        باتش<span className="text-accent">.</span>
      </Link>
      <nav className="flex gap-4 text-[15px] text-muted">
        <Link href="/" className="hover:text-ink">الرئيسية</Link>
        <Link href="/#upcoming" className="hover:text-ink">التحديثات القادمة</Link>
        <Link href="/games" className="hover:text-ink">كل الألعاب</Link>
      </nav>
      <form action="/search" className="ms-auto w-full max-w-md flex-1 sm:w-auto">
        <input
          name="q"
          type="search"
          placeholder="🔍 ابحث عن لعبة…"
          aria-label="ابحث عن لعبة"
          className="w-full rounded-[10px] border border-line bg-bg px-3.5 py-2 text-ink placeholder:text-muted focus:border-accent focus:outline-none"
        />
      </form>
      {/* الحسابات في المرحلة ٣ */}
      <span className="rounded-[10px] border border-line px-4 py-2 text-sm text-muted" title="قريباً">
        دخول
      </span>
    </header>
  );
}

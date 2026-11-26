"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "الرئيسية", match: (p: string) => p === "/" },
  { href: "/upcoming", label: "التحديثات القادمة", match: (p: string) => p.startsWith("/upcoming") },
  { href: "/games", label: "كل الألعاب", match: (p: string) => p.startsWith("/games") },
];

/** نفس الروابط بدون تلوين الصفحة الحالية — تبان لحظة لين يجهز المكوّن الحقيقي */
export function NavLinksFallback() {
  return (
    <nav className="flex gap-4 whitespace-nowrap text-[15px] text-muted">
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="py-1 hover:text-ink">
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

/** روابط القائمة العلوية، والرابط الحالي يتلوّن بالأخضر وتحته خط */
export function NavLinks() {
  const pathname = usePathname() ?? "/";
  return (
    <nav className="flex gap-4 whitespace-nowrap text-[15px]">
      {links.map((l) => {
        const active = l.match(pathname);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`relative py-1 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-right after:bg-accent after:transition-transform ${
              active ? "font-bold text-accent after:scale-x-100" : "text-muted after:scale-x-0 hover:text-ink hover:after:scale-x-100"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

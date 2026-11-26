import { Search } from "lucide-react";
import { Suspense } from "react";
import { Logo } from "./Logo";
import { NavLinks, NavLinksFallback } from "./NavLinks";
import { UserMenu } from "./UserMenu";

export function Header() {
  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center gap-4 border-b border-line bg-panel/90 px-4 py-3 backdrop-blur sm:px-7">
      <Logo />
      <Suspense fallback={<NavLinksFallback />}>
        <NavLinks />
      </Suspense>
      <form action="/search" className="relative ms-auto w-full max-w-md flex-1 sm:w-auto">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          name="q"
          type="search"
          placeholder="ابحث عن لعبة…"
          aria-label="ابحث عن لعبة"
          className="w-full rounded-[10px] border border-line bg-bg py-2 ps-9 pe-3.5 text-ink transition-shadow placeholder:text-muted focus:border-accent focus:shadow-[0_0_0_3px_rgba(74,222,128,0.2)] focus:outline-none"
        />
      </form>
      <Suspense fallback={<div className="skeleton h-9 w-40 rounded-[10px]" />}>
        <UserMenu />
      </Suspense>
    </header>
  );
}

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
      <form action="/search" className="ms-auto w-full max-w-md flex-1 sm:w-auto">
        <input
          name="q"
          type="search"
          placeholder="🔍 ابحث عن لعبة…"
          aria-label="ابحث عن لعبة"
          className="w-full rounded-[10px] border border-line bg-bg px-3.5 py-2 text-ink transition-shadow placeholder:text-muted focus:border-accent focus:shadow-[0_0_0_3px_rgba(74,222,128,0.2)] focus:outline-none"
        />
      </form>
      <Suspense fallback={<div className="skeleton h-9 w-40 rounded-[10px]" />}>
        <UserMenu />
      </Suspense>
    </header>
  );
}

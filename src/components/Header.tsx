import { Search } from "lucide-react";
import { Suspense } from "react";
import { Logo } from "./Logo";
import { NavLinks, NavLinksFallback } from "./NavLinks";
import { UserMenu } from "./UserMenu";

/**
 * الجوال: سطر للشعار والحساب، تحته الروابط (تتمرر لو ضاقت)، وتحتها البحث بعرض كامل.
 * الشاشات الكبيرة (lg): كلها بسطر واحد.
 */
export function Header() {
  return (
    <header className="z-30 flex flex-wrap lg:sticky lg:top-0 items-center gap-x-4 gap-y-2.5 border-b border-line bg-panel/90 px-4 py-3 backdrop-blur sm:px-7">
      <Logo />
      <div className="order-3 -mx-1 w-full overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:order-none lg:mx-0 lg:w-auto lg:overflow-visible lg:px-0">
        <Suspense fallback={<NavLinksFallback />}>
          <NavLinks />
        </Suspense>
      </div>
      <form action="/search" className="relative order-4 w-full lg:order-none lg:ms-auto lg:w-auto lg:max-w-md lg:flex-1">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          name="q"
          type="search"
          placeholder="ابحث عن لعبة…"
          aria-label="ابحث عن لعبة"
          className="w-full rounded-[10px] border border-line bg-bg py-2 ps-9 pe-3.5 text-ink transition-shadow placeholder:text-muted focus:border-accent focus:shadow-[0_0_0_3px_rgba(74,222,128,0.2)] focus:outline-none"
        />
      </form>
      <div className="order-2 ms-auto lg:order-none lg:ms-0">
        <Suspense fallback={<div className="skeleton h-9 w-32 rounded-[10px]" />}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}

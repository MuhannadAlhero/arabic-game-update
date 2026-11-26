import Link from "next/link";

/** علامة Gamer News: يد تحكم بيضاء على مربع بتدرّج أخضر → سماوي */
export function LogoMark({ size = 38, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="gn-tile" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4ade80" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#gn-tile)" />
      {/* جسم يد التحكم */}
      <path
        d="M12.2 12.5h15.6a5 5 0 0 1 4.9 4.1l1.4 7.7a3.3 3.3 0 0 1-5.6 2.9l-2.3-2.4H13.8l-2.3 2.4a3.3 3.3 0 0 1-5.6-2.9l1.4-7.7a5 5 0 0 1 4.9-4.1Z"
        fill="#fff"
      />
      {/* أزرار الاتجاه */}
      <rect x="11.6" y="17.4" width="6.4" height="2.2" rx="1.1" fill="#0e1116" />
      <rect x="13.7" y="15.3" width="2.2" height="6.4" rx="1.1" fill="#0e1116" />
      {/* زرّين */}
      <circle cx="25.6" cy="16.9" r="1.5" fill="#0e1116" />
      <circle cx="28.4" cy="19.7" r="1.5" fill="#0e1116" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" dir="ltr" className="group flex items-center gap-2.5" aria-label="Gamer News — الرئيسية">
      <LogoMark className="drop-shadow-[0_4px_14px_rgba(74,222,128,0.35)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[22px] font-bold uppercase tracking-[0.08em]">
          Gamer
          <span className="bg-gradient-to-r from-accent to-[#22d3ee] bg-clip-text text-transparent"> News</span>
        </span>
        <span dir="rtl" className="mt-0.5 hidden text-[10.5px] text-muted sm:block">
          تحديثات الألعاب بالعربي
        </span>
      </span>
    </Link>
  );
}

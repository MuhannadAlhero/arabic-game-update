import Link from "next/link";

/** شعار جيمر نيوز: يد تحكم بسيطة + اسم الموقع */
export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2" aria-label="جيمر نيوز — الرئيسية">
      <svg
        width="34"
        height="34"
        viewBox="0 0 34 34"
        aria-hidden="true"
        className="transition-transform duration-300 group-hover:-rotate-6"
      >
        <rect x="1" y="5" width="32" height="24" rx="11" fill="#4ade80" />
        {/* أزرار الاتجاه */}
        <rect x="8" y="15.5" width="9" height="3" rx="1" fill="#0e1116" />
        <rect x="11" y="12.5" width="3" height="9" rx="1" fill="#0e1116" />
        {/* زرين */}
        <circle cx="23" cy="14.5" r="2" fill="#0e1116" />
        <circle cx="26.5" cy="19" r="2" fill="#0e1116" />
      </svg>
      <span className="text-xl font-bold leading-none">
        جيمر <span className="text-accent">نيوز</span>
      </span>
    </Link>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <div className="text-6xl font-bold text-accent">٤٠٤</div>
      <h1 className="my-3 text-2xl font-bold">الصفحة غير موجودة</h1>
      <p className="text-muted">يمكن الرابط غلط، أو اللعبة أو التحديث انحذف.</p>
      <Link href="/" className="mt-6 inline-block rounded-[10px] bg-accent px-5 py-2 font-bold text-[#06210f]">
        رجوع للرئيسية
      </Link>
    </div>
  );
}

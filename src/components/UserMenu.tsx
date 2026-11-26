import { LayoutDashboard, LogOut } from "lucide-react";
import Link from "next/link";
import { logOutAction } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth/current";

/** يمين الهيدر: اسم المستخدم وخروج، أو أزرار الدخول والتسجيل. على الجوال تبان الأيقونات بس */
export async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/login" className="rounded-[10px] border border-line px-3 py-2 text-sm transition-colors hover:border-accent sm:px-4">
          دخول
        </Link>
        <Link href="/signup" className="hidden rounded-[10px] bg-accent px-3 py-2 text-sm font-bold sm:inline-block text-[#06210f] transition-transform hover:scale-105 sm:px-4">
          حساب جديد
        </Link>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      {user.role === "ADMIN" && (
        <Link
          href="/admin"
          className="flex items-center gap-1.5 rounded-[10px] border border-line px-2.5 py-2 text-sm text-muted hover:text-ink sm:px-3"
          aria-label="لوحة التحكم"
        >
          <LayoutDashboard className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">لوحة التحكم</span>
        </Link>
      )}
      <span className="flex items-center gap-2 text-sm" title={user.name}>
        <span className="grid size-8 place-items-center rounded-full bg-accent font-bold text-[#06210f]" aria-hidden="true">
          {user.name.charAt(0)}
        </span>
        <span className="hidden max-w-28 truncate font-medium sm:inline">{user.name}</span>
      </span>
      <form action={logOutAction}>
        <button
          type="submit"
          aria-label="خروج"
          className="flex items-center gap-1.5 rounded-[10px] border border-line px-2.5 py-2 text-sm text-muted hover:border-hot hover:text-hot sm:px-3"
        >
          <LogOut className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">خروج</span>
        </button>
      </form>
    </div>
  );
}

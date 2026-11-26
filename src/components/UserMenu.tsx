import Link from "next/link";
import { logOutAction } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth/current";

/** يمين الهيدر: اسم المستخدم وخروج، أو أزرار الدخول والتسجيل */
export async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/login" className="rounded-[10px] border border-line px-4 py-2 text-sm transition-colors hover:border-accent">
          دخول
        </Link>
        <Link href="/signup" className="rounded-[10px] bg-accent px-4 py-2 text-sm font-bold text-[#06210f] transition-transform hover:scale-105">
          حساب جديد
        </Link>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      {user.role === "ADMIN" && (
        <Link href="/admin" className="rounded-[10px] border border-line px-3 py-2 text-sm text-muted hover:text-ink">
          لوحة التحكم
        </Link>
      )}
      <span className="flex items-center gap-2 text-sm">
        <span className="grid size-8 place-items-center rounded-full bg-accent font-bold text-[#06210f]" aria-hidden="true">
          {user.name.charAt(0)}
        </span>
        <span className="max-w-28 truncate font-medium">{user.name}</span>
      </span>
      <form action={logOutAction}>
        <button type="submit" className="rounded-[10px] border border-line px-3 py-2 text-sm text-muted hover:border-hot hover:text-hot">
          خروج
        </button>
      </form>
    </div>
  );
}

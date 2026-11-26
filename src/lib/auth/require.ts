import { notFound, redirect } from "next/navigation";
import { getActionUser, getCurrentUser } from "./current";

/** للصفحات: الزائر يروح لصفحة الدخول، والمستخدم العادي يشوف ٤٠٤ (ما نكشف وجود اللوحة) */
export async function requireAdminPage(next = "/admin") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (user.role !== "ADMIN") notFound();
  return user;
}

/** للـ Server Actions: يرجع الأدمن أو null (الـ action يرفض بدون ما يسوي شي) */
export async function getAdmin() {
  const user = await getActionUser();
  return user?.role === "ADMIN" ? user : null;
}

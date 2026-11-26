import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { GameForm } from "@/components/admin/GameForm";
import { PageSkeleton } from "@/components/Skeletons";
import { requireAdminPage } from "@/lib/auth/require";

export const metadata = { title: "لعبة جديدة — لوحة التحكم", robots: { index: false } };

export default function NewGamePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  await requireAdminPage("/admin/games/new");
  return (
    <AdminShell active="games" title="＋ لعبة جديدة">
      <p className="mb-4 text-sm text-muted">
        لو اللعبة على Steam، حط رقمها وبعدها اضغط «اسحب من Steam» في النظرة العامة عشان تنسحب تحديثاتها. لو مو على Steam (مثل Fortnite وValorant)، حط رابط صورة وأضف تحديثاتها يدوياً.
      </p>
      <GameForm initial={{ name: "", slug: "", steamAppId: "", genre: "", aliases: "", cover: "slate", imageUrl: "" }} />
    </AdminShell>
  );
}

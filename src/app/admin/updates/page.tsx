import Link from "next/link";
import { Suspense } from "react";
import { AdminShell, btn, btnGhost } from "@/components/admin/AdminShell";
import { inputCls } from "@/components/admin/fields";
import { CategoryTag } from "@/components/Badges";
import { PageSkeleton } from "@/components/Skeletons";
import { SourceTag } from "@/components/Tags";
import { listUpdatesAdmin, type UpdateFilter } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/auth/require";
import { prisma } from "@/lib/db";
import { timeAgoAr } from "@/lib/format";

export const metadata = { title: "التحديثات — لوحة التحكم", robots: { index: false } };

export default function AdminUpdatesPage({ searchParams }: PageProps<"/admin/updates">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

function SummaryStatus({ status, has }: { status: string; has: boolean }) {
  if (!has) return <span className="rounded-md bg-[#2b2410] px-2 py-0.5 text-xs text-warn">بدون ملخص</span>;
  if (status === "AI_DRAFT") return <span className="rounded-md bg-[#0f2a3a] px-2 py-0.5 text-xs text-accent2">مسودة AI</span>;
  return <span className="rounded-md bg-[#10291a] px-2 py-0.5 text-xs text-accent">تمت المراجعة</span>;
}

async function Content({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdminPage("/admin/updates");
  const sp = await searchParams;
  const filter: UpdateFilter = {
    gameId: one(sp.game) || undefined,
    source: one(sp.source) || undefined,
    summary: (["missing", "draft", "reviewed"].includes(one(sp.summary)) ? one(sp.summary) : undefined) as UpdateFilter["summary"],
    q: one(sp.q) || undefined,
  };
  const now = new Date();
  const [rows, games] = await Promise.all([
    listUpdatesAdmin(filter, 100),
    prisma.game.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <AdminShell active="updates" title="التحديثات" actions={<Link href="/admin/updates/new" className={btn}>تحديث يدوي جديد</Link>}>
      <form className="mb-4 grid gap-2 rounded-2xl border border-line bg-panel p-3 grid-cols-1 sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_1.4fr_auto]">
        <select name="game" defaultValue={filter.gameId ?? ""} className={inputCls} aria-label="اللعبة">
          <option value="">كل الألعاب</option>
          {games.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
        <select name="source" defaultValue={filter.source ?? ""} className={inputCls} aria-label="المصدر">
          <option value="">كل المصادر</option>
          <option value="STEAM">Steam</option>
          <option value="MANUAL">يدوي</option>
        </select>
        <select name="summary" defaultValue={filter.summary ?? ""} className={inputCls} aria-label="الملخص">
          <option value="">كل الملخصات</option>
          <option value="missing">بدون ملخص</option>
          <option value="draft">مسودة AI</option>
          <option value="reviewed">تمت المراجعة</option>
        </select>
        <input name="q" defaultValue={filter.q ?? ""} placeholder="بحث في العنوان…" className={inputCls} />
        <button type="submit" className={btnGhost}>فلترة</button>
      </form>

      <p className="mb-2 text-sm text-muted">{rows.length.toLocaleString("ar")} تحديث{rows.length === 100 ? " (أول ١٠٠)" : ""}</p>
      <div className="overflow-x-auto rounded-2xl border border-line bg-panel">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="text-muted">
              {["اللعبة", "العنوان", "التصنيف", "المصدر", "الملخص", "التاريخ", ""].map((h) => (
                <th key={h} className="border-b border-line p-2.5 text-start font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id} className="hover:bg-panel2/50">
                <td className="border-b border-line p-2.5 whitespace-nowrap">{u.game.name}</td>
                <td className="max-w-80 border-b border-line p-2.5">
                  <div dir="auto" className="truncate text-start">{u.title}</div>
                </td>
                <td className="border-b border-line p-2.5"><CategoryTag category={u.category} /></td>
                <td className="border-b border-line p-2.5"><SourceTag source={u.source} /></td>
                <td className="border-b border-line p-2.5"><SummaryStatus status={u.summaryStatus} has={!!u.summaryAr} /></td>
                <td className="border-b border-line p-2.5 whitespace-nowrap text-muted">
                  {u.isUpcoming && u.publishedAt > now ? <span className="text-warn">قادم {timeAgoAr(u.publishedAt, now)}</span> : timeAgoAr(u.publishedAt, now)}
                </td>
                <td className="border-b border-line p-2.5 whitespace-nowrap">
                  <Link href={`/admin/updates/${u.id}`} className="font-bold text-accent hover:underline">تعديل</Link>
                  <Link href={`/updates/${u.id}`} className="ms-3 text-muted hover:text-ink">عرض</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-6 text-center text-muted">ما فيه تحديثات بهذي الفلترة.</p>}
      </div>
    </AdminShell>
  );
}

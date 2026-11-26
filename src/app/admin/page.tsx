import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current";
import { CardsSkeleton } from "@/components/Skeletons";
import { SourceTag } from "@/components/Tags";
import { timeAgoAr } from "@/lib/format";
import { getAdminStats, getLatestUpdates } from "@/lib/queries";

export const metadata = { title: "لوحة التحكم", robots: { index: false } };

const menu = ["نظرة عامة", "الألعاب", "التحديثات", "+ تحديث يدوي", "التعليقات", "المستخدمين", "سحب Steam"];

export default function AdminPage() {
  return (
    <Suspense fallback={<CardsSkeleton />}>
      <AdminContent />
    </Suspense>
  );
}

async function AdminContent() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") notFound();
  const now = new Date();
  const [stats, updates] = await Promise.all([getAdminStats(now), getLatestUpdates(10, now)]);
  const cards = [
    { label: "الألعاب", value: stats.games, color: "" },
    { label: "تحديثات آخر ٢٤ ساعة", value: stats.updatesLast24h, color: "" },
    { label: "ملخصات تنتظر مراجعة", value: stats.drafts, color: "text-accent2" },
    { label: "التعليقات", value: stats.comments, color: "text-warn" },
  ];

  return (
    <>
      <div className="mb-5 rounded-xl border border-[#5a4714] bg-[#2b2410] px-4 py-2.5 text-sm text-warn">
        لوحة التحكم للعرض فقط حالياً — التعديل وإضافة التحديثات يدوياً يجون في المرحلة الرابعة.
      </div>
      <div className="grid gap-5 md:grid-cols-[210px_1fr]">
        <aside className="flex flex-row flex-wrap gap-1 md:flex-col">
          {menu.map((m, i) => (
            <div key={m} className={`rounded-lg px-3 py-2 ${i === 0 ? "bg-panel2 text-ink" : "text-muted"}`}>
              {m}
            </div>
          ))}
        </aside>
        <div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {cards.map((c) => (
              <div key={c.label} className="rounded-2xl border border-line bg-panel p-4">
                <span className="text-[13px] text-muted">{c.label}</span>
                <b className={`block text-3xl ${c.color}`}>{c.value.toLocaleString("ar")}</b>
              </div>
            ))}
          </div>

          <h2 className="mb-3 mt-7 text-xl font-bold">آخر التحديثات</h2>
          <div className="overflow-x-auto rounded-2xl border border-line bg-panel px-1.5">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="text-muted">
                  {["اللعبة", "العنوان", "المصدر", "الملخص", "التاريخ"].map((h) => (
                    <th key={h} className="border-b border-line p-2.5 text-start font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {updates.map((u) => (
                  <tr key={u.id}>
                    <td className="border-b border-line p-2.5">{u.game.name}</td>
                    <td className="border-b border-line p-2.5">
                      <Link href={`/updates/${u.id}`} className="hover:text-accent">
                        {u.title}
                      </Link>
                    </td>
                    <td className="border-b border-line p-2.5">
                      <SourceTag source={u.source} />
                    </td>
                    <td className="border-b border-line p-2.5">
                      <SummaryStatus status={u.summaryStatus} />
                    </td>
                    <td className="border-b border-line p-2.5 text-muted">{timeAgoAr(u.publishedAt, now)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

function SummaryStatus({ status }: { status: string }) {
  if (status === "REVIEWED") return <span className="rounded-md bg-[#10291a] px-2 py-0.5 text-xs text-accent">تمت المراجعة</span>;
  if (status === "AI_DRAFT") return <span className="rounded-md bg-[#0f2a3a] px-2 py-0.5 text-xs text-accent2">مسودة AI</span>;
  return <span className="rounded-md bg-panel2 px-2 py-0.5 text-xs text-muted">بدون ملخص</span>;
}

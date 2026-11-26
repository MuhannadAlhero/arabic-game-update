import { PenLine, RefreshCw } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { AdminShell, btnGhost } from "@/components/admin/AdminShell";
import { SyncButton } from "@/components/admin/SyncButton";
import { PageSkeleton } from "@/components/Skeletons";
import { listUpdatesAdmin } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/auth/require";
import { prisma } from "@/lib/db";
import { timeAgoAr } from "@/lib/format";

export const metadata = { title: "لوحة التحكم", robots: { index: false } };

export default function AdminPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Overview />
    </Suspense>
  );
}

async function Overview() {
  await requireAdminPage();
  const now = new Date();
  const dayAgo = new Date(now.getTime() - 86_400_000);
  const [games, updates, last24h, missing, upcoming, users, comments, lastSynced, needSummary] = await Promise.all([
    prisma.game.count(),
    prisma.update.count(),
    prisma.update.count({ where: { publishedAt: { gte: dayAgo, lte: now } } }),
    prisma.update.count({ where: { summaryAr: null } }),
    prisma.update.count({ where: { isUpcoming: true, publishedAt: { gt: now } } }),
    prisma.user.count(),
    prisma.comment.count(),
    prisma.update.findFirst({ where: { source: "STEAM" }, orderBy: { createdAt: "desc" }, select: { createdAt: true } }),
    listUpdatesAdmin({ summary: "missing" }, 6),
  ]);

  const cards = [
    { label: "الألعاب", value: games, href: "/admin/games" },
    { label: "كل التحديثات", value: updates, href: "/admin/updates" },
    { label: "آخر ٢٤ ساعة", value: last24h, href: "/admin/updates" },
    { label: "بدون ملخص عربي", value: missing, href: "/admin/updates?summary=missing", tone: "text-warn" },
    { label: "قادمة معلنة", value: upcoming, href: "/upcoming", tone: "text-accent2" },
    { label: "المستخدمين", value: users, href: "/admin/users" },
    { label: "التعليقات", value: comments, href: "/admin/comments" },
  ];

  return (
    <AdminShell active="overview" title="نظرة عامة">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="rounded-2xl border border-line bg-panel p-4 transition-colors hover:border-accent">
            <span className="text-[13px] text-muted">{c.label}</span>
            <b className={`block text-3xl ${c.tone ?? ""}`}>{c.value.toLocaleString("ar")}</b>
          </Link>
        ))}
      </div>

      <section className="mt-6 rounded-2xl border border-line bg-panel p-5">
        <h2 className="mb-1 flex items-center gap-2 font-bold"><RefreshCw className="size-4 text-accent" aria-hidden="true" /> السحب من Steam</h2>
        <p className="mb-3 text-sm text-muted">
          آخر تحديث جديد انسحب: {lastSynced ? timeAgoAr(lastSynced.createdAt, now) : "ما صار للحين"}. يسحب آخر ١٠ إعلانات رسمية لكل لعبة لها رقم Steam.
        </p>
        <SyncButton />
      </section>

      <section className="mt-6">
        <div className="mb-3 flex items-center gap-3">
          <h2 className="flex items-center gap-2 font-bold"><PenLine className="size-4 text-warn" aria-hidden="true" /> تحتاج ملخص عربي</h2>
          <Link href="/admin/updates?summary=missing" className="ms-auto text-sm text-accent hover:underline">عرض الكل ←</Link>
        </div>
        <div className="space-y-2">
          {needSummary.map((u) => (
            <Link key={u.id} href={`/admin/updates/${u.id}`} className="flex items-center gap-3 rounded-xl border border-line bg-panel px-4 py-3 hover:border-accent">
              <span className="text-xs font-bold text-accent">{u.game.name}</span>
              <span dir="auto" className="flex-1 truncate text-start">{u.title}</span>
              <span className="text-xs text-muted">{timeAgoAr(u.publishedAt, now)}</span>
            </Link>
          ))}
          {needSummary.length === 0 && <p className="text-muted">كل التحديثات لها ملخص.</p>}
        </div>
      </section>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/admin/updates/new" className={btnGhost}>أضف تحديث قادم أو يدوي</Link>
        <Link href="/admin/games/new" className={btnGhost}>أضف لعبة</Link>
      </div>
    </AdminShell>
  );
}

"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import {
  createGame,
  createManualUpdate,
  deleteGame,
  deleteUpdate,
  editSteamUpdate,
  editUpdate,
  setUserRole,
  updateGame,
} from "@/lib/admin/data";
import { parseGameInput, parseSteamEditInput, parseUpdateInput, type Raw } from "@/lib/admin/validate";
import { prisma } from "@/lib/db";
import { getAdmin } from "@/lib/auth/require";
import { deleteComment } from "@/lib/comments";
import { syncAllSteamGames } from "@/lib/steam";

// كل action هنا يتأكد بنفسه إن اللي يطلبه أدمن، لأن أي أحد يقدر يرسل POST مباشرة.

export type AdminFormState = { errors?: Record<string, string>; error?: string; values?: Raw; tries?: number };

const NOT_ADMIN: AdminFormState = { error: "هذي العملية للأدمن بس" };

const toRaw = (fd: FormData): Raw => {
  const raw: Raw = {};
  for (const [k, v] of fd.entries()) if (typeof v === "string") raw[k] = v;
  return raw;
};

export async function saveGameAction(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  if (!(await getAdmin())) return NOT_ADMIN;
  const raw = toRaw(fd);
  const parsed = parseGameInput(raw);
  if (!parsed.ok) return { tries: (_prev.tries ?? 0) + 1, errors: parsed.errors, values: raw };
  const id = raw.id?.trim();
  const r = id ? await updateGame(id, parsed.data) : await createGame(parsed.data);
  if (!r.ok) return { tries: (_prev.tries ?? 0) + 1, errors: r.errors, values: raw };
  redirect("/admin/games");
}

export async function deleteGameAction(fd: FormData) {
  if (!(await getAdmin())) return;
  await deleteGame(String(fd.get("id") ?? ""));
  redirect("/admin/games");
}

export async function saveUpdateAction(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  if (!(await getAdmin())) return NOT_ADMIN;
  const raw = toRaw(fd);
  const id = raw.id?.trim();
  const existing = id ? await prisma.update.findUnique({ where: { id }, select: { source: true, publishedAt: true } }) : null;
  if (id && !existing) return { tries: (_prev.tries ?? 0) + 1, error: "التحديث غير موجود", values: raw };

  if (existing?.source === "STEAM") {
    const parsed = parseSteamEditInput(raw);
    if (!parsed.ok) return { tries: (_prev.tries ?? 0) + 1, errors: parsed.errors, values: raw };
    const r = await editSteamUpdate(id!, parsed.data);
    if (!r.ok) return { tries: (_prev.tries ?? 0) + 1, error: r.error, values: raw };
    redirect("/admin/updates");
  }

  const parsed = parseUpdateInput(raw, new Date(), { keepDate: existing?.publishedAt });
  if (!parsed.ok) return { tries: (_prev.tries ?? 0) + 1, errors: parsed.errors, values: raw };
  const r = id ? await editUpdate(id, parsed.data) : await createManualUpdate(parsed.data);
  if (!r.ok) return { tries: (_prev.tries ?? 0) + 1, error: r.error, values: raw };
  redirect("/admin/updates");
}

export async function deleteUpdateAction(fd: FormData) {
  if (!(await getAdmin())) return;
  await deleteUpdate(String(fd.get("id") ?? ""));
  redirect("/admin/updates");
}

export async function adminDeleteCommentAction(fd: FormData) {
  const admin = await getAdmin();
  if (!admin) return;
  await deleteComment({ userId: admin.id, role: admin.role, commentId: String(fd.get("commentId") ?? "") });
  refresh();
}

export async function setRoleAction(fd: FormData) {
  const admin = await getAdmin();
  if (!admin) return;
  await setUserRole(admin.id, String(fd.get("userId") ?? ""), String(fd.get("role") ?? ""));
  refresh();
}

export type SyncState = { message?: string; failed?: boolean };

export async function syncSteamAction(): Promise<SyncState> {
  if (!(await getAdmin())) return { message: "هذي العملية للأدمن بس", failed: true };
  const t = await syncAllSteamGames();
  refresh();
  return {
    message: `✓ ${t.created} تحديث جديد، ${t.updated} محدّث${t.failed ? `، ${t.failed} لعبة فشلت` : ""}`,
    failed: t.failed > 0,
  };
}

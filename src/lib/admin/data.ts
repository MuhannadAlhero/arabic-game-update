// عمليات لوحة التحكم على قاعدة البيانات. التحقق من صلاحية الأدمن يصير في الـ Server Actions.
import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import type { GameData, SteamEditData, UpdateData } from "./validate";

type GameResult = { ok: true; id: string } | { ok: false; errors: Partial<Record<keyof GameData, string>> };

async function gameConflicts(data: GameData, exceptId?: string) {
  const errors: Partial<Record<keyof GameData, string>> = {};
  const notSelf = exceptId ? { id: { not: exceptId } } : {};
  if (await prisma.game.findFirst({ where: { slug: data.slug, ...notSelf }, select: { id: true } })) {
    errors.slug = "فيه لعبة ثانية بنفس الرابط";
  }
  if (data.steamAppId && (await prisma.game.findFirst({ where: { steamAppId: data.steamAppId, ...notSelf }, select: { id: true } }))) {
    errors.steamAppId = "فيه لعبة ثانية بنفس رقم Steam";
  }
  return errors;
}

export async function createGame(data: GameData): Promise<GameResult> {
  const errors = await gameConflicts(data);
  if (Object.keys(errors).length) return { ok: false, errors };
  const g = await prisma.game.create({ data });
  return { ok: true, id: g.id };
}

export async function updateGame(id: string, data: GameData): Promise<GameResult> {
  if (!(await prisma.game.findUnique({ where: { id }, select: { id: true } }))) return { ok: false, errors: { name: "اللعبة غير موجودة" } };
  const errors = await gameConflicts(data, id);
  if (Object.keys(errors).length) return { ok: false, errors };
  await prisma.game.update({ where: { id }, data });
  return { ok: true, id };
}

/** يحذف اللعبة مع كل تحديثاتها وتعليقاتها ومتابعيها */
export async function deleteGame(id: string) {
  await prisma.game.deleteMany({ where: { id } });
}

type UpdateResult = { ok: true; id: string } | { ok: false; error: string };

export async function createManualUpdate(data: UpdateData): Promise<UpdateResult> {
  if (!(await prisma.game.findUnique({ where: { id: data.gameId }, select: { id: true } }))) {
    return { ok: false, error: "اللعبة غير موجودة" };
  }
  const u = await prisma.update.create({ data: { ...data, source: "MANUAL" } });
  return { ok: true, id: u.id };
}

/**
 * تعديل تحديث. اليدوي يتعدّل بالكامل، أما تحديث Steam فيتعدّل فيه الملخص والتصنيف والحجم بس
 * (العنوان والنص الرسمي يجون من Steam وينكتبون من جديد مع كل سحب).
 */
export async function editUpdate(id: string, data: UpdateData): Promise<UpdateResult> {
  const existing = await prisma.update.findUnique({ where: { id }, select: { source: true } });
  if (!existing) return { ok: false, error: "التحديث غير موجود" };
  const { summaryAr, summaryStatus, category, size } = data;
  if (existing.source === "STEAM") {
    await prisma.update.update({ where: { id }, data: { summaryAr, summaryStatus, category, size } });
  } else {
    if (!(await prisma.game.findUnique({ where: { id: data.gameId }, select: { id: true } }))) {
      return { ok: false, error: "اللعبة غير موجودة" };
    }
    await prisma.update.update({ where: { id }, data });
  }
  return { ok: true, id };
}

export async function editSteamUpdate(id: string, data: SteamEditData): Promise<UpdateResult> {
  const r = await prisma.update.updateMany({ where: { id, source: "STEAM" }, data });
  return r.count ? { ok: true, id } : { ok: false, error: "التحديث غير موجود" };
}

/** يحذف التحديثات اليدوية بس — تحديث Steam بيرجع مع السحب الجاي وتضيع تعليقاته */
export async function deleteUpdate(id: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const r = await prisma.update.deleteMany({ where: { id, source: { not: "STEAM" } } });
  return r.count ? { ok: true } : { ok: false, error: "ما ينحذف (تحديث Steam أو غير موجود)" };
}

export type UpdateFilter = { gameId?: string; source?: string; summary?: "missing" | "draft" | "reviewed"; q?: string };

export function listUpdatesAdmin(filter: UpdateFilter = {}, take = 50) {
  const where: Prisma.UpdateWhereInput = {};
  if (filter.gameId) where.gameId = filter.gameId;
  if (filter.source === "STEAM" || filter.source === "MANUAL") where.source = filter.source;
  if (filter.summary === "missing") where.summaryAr = null;
  if (filter.summary === "draft") where.summaryStatus = "AI_DRAFT";
  if (filter.summary === "reviewed") where.summaryStatus = "REVIEWED";
  if (filter.q?.trim()) where.title = { contains: filter.q.trim(), mode: "insensitive" };
  return prisma.update.findMany({
    where,
    orderBy: { publishedAt: "desc" },
    take,
    include: { game: { select: { name: true, slug: true } }, _count: { select: { comments: true } } },
  });
}

export function listCommentsAdmin(take = 50) {
  return prisma.comment.findMany({
    orderBy: { createdAt: "desc" },
    take,
    include: {
      user: { select: { name: true, email: true } },
      update: { select: { id: true, title: true, game: { select: { name: true } } } },
      _count: { select: { likes: true, replies: true } },
    },
  });
}

export function listUsersAdmin() {
  return prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, role: true, createdAt: true, _count: { select: { comments: true, follows: true } } },
  });
}

export async function setUserRole(actorId: string, targetId: string, role: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (role !== "USER" && role !== "ADMIN") return { ok: false, error: "صلاحية غير معروفة" };
  if (actorId === targetId) return { ok: false, error: "ما تقدر تغيّر صلاحيتك بنفسك" };
  const r = await prisma.user.updateMany({ where: { id: targetId }, data: { role } });
  return r.count ? { ok: true } : { ok: false, error: "المستخدم غير موجود" };
}

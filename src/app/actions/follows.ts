"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { getActionUser as getCurrentUser } from "@/lib/auth/current";
import { toggleFollow } from "@/lib/follows";
import { safePath } from "@/lib/safe-path";

export async function toggleFollowAction(fd: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(safePath(fd.get("back")))}`);
  await toggleFollow(user.id, String(fd.get("gameId") ?? ""));
  refresh();
}

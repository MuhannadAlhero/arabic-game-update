"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { logIn, signUp, type FieldErrors } from "@/lib/auth/accounts";
import { endSession, startSession } from "@/lib/auth/current";
import { safePath } from "@/lib/safe-path";

export type AuthState = { errors?: FieldErrors; error?: string; values?: { name?: string; email?: string } };

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "");

const safeNext = (fd: FormData) => safePath(fd.get("next"));

export async function signUpAction(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const input = { name: str(fd, "name"), email: str(fd, "email"), password: str(fd, "password") };
  const r = await signUp(input);
  if (!r.ok) return { errors: r.errors, values: { name: input.name, email: input.email } };
  await startSession(r.userId);
  redirect(safeNext(fd));
}

export async function logInAction(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const email = str(fd, "email");
  // Vercel يحط عنوان الزائر الحقيقي أول قيمة في x-forwarded-for
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null;
  const r = await logIn({ email, password: str(fd, "password"), ip });
  if (!r.ok) return { error: r.error, values: { email } };
  await startSession(r.userId);
  redirect(safeNext(fd));
}

export async function logOutAction() {
  await endSession();
  redirect("/");
}

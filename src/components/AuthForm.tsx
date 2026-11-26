"use client";

import { LogIn, UserPlus } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { logInAction, signUpAction, type AuthState } from "@/app/actions/auth";

const input =
  "w-full rounded-[10px] border border-line bg-bg px-3.5 py-2.5 text-ink transition-shadow placeholder:text-muted focus:border-accent focus:shadow-[0_0_0_3px_rgba(74,222,128,0.2)] focus:outline-none aria-invalid:border-hot";

function Field({ label, error, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  const id = `f-${props.name}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <input id={id} className={input} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} {...props} />
      {error && <p id={`${id}-err`} className="mt-1 text-sm text-hot">{error}</p>}
    </div>
  );
}

export function AuthForm({ mode, next }: { mode: "login" | "signup"; next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "login" ? logInAction : signUpAction, {});
  const signup = mode === "signup";

  return (
    <form action={action} className="rise mx-auto w-full max-w-md space-y-4 rounded-2xl border border-line bg-panel p-6 sm:p-8">
      <div className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-accent/25 to-accent2/15 text-accent ring-1 ring-accent/30" aria-hidden="true">
          {signup ? <UserPlus className="size-7" strokeWidth={2} /> : <LogIn className="size-7" strokeWidth={2} />}
        </span>
        <h1 className="mt-3 text-2xl font-bold">{signup ? "حساب جديد" : "أهلاً من جديد"}</h1>
        <p className="mt-1 text-sm text-muted">
          {signup ? "سجّل عشان تعلّق وتتابع ألعابك المفضلة" : "سجّل دخولك عشان تعلّق وتتابع ألعابك"}
        </p>
      </div>
      <input type="hidden" name="next" value={next} />
      {state.error && (
        <div role="alert" className="rounded-[10px] border border-hot/40 bg-hot/10 px-3 py-2 text-sm text-hot">
          {state.error}
        </div>
      )}
      {signup && (
        <Field label="الاسم" name="name" autoComplete="nickname" required maxLength={30} defaultValue={state.values?.name} error={state.errors?.name} />
      )}
      <Field
        label="الإيميل"
        name="email"
        type="email"
        dir="ltr"
        autoComplete="email"
        required
        defaultValue={state.values?.email}
        error={state.errors?.email}
      />
      <Field
        label="كلمة المرور"
        name="password"
        type="password"
        dir="ltr"
        autoComplete={signup ? "new-password" : "current-password"}
        required
        minLength={signup ? 8 : undefined}
        error={state.errors?.password}
      />
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-[10px] bg-accent py-2.5 font-bold text-[#06210f] transition-transform hover:scale-[1.01] disabled:opacity-60"
      >
        {pending ? "لحظة…" : signup ? "سجّل" : "دخول"}
      </button>
      <p className="text-center text-sm text-muted">
        {signup ? "عندك حساب؟ " : "ما عندك حساب؟ "}
        <Link href={`/${signup ? "login" : "signup"}?next=${encodeURIComponent(next)}`} className="font-bold text-accent hover:underline">
          {signup ? "سجّل دخول" : "سوّ حساب"}
        </Link>
      </p>
    </form>
  );
}

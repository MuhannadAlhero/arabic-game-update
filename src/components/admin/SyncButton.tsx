"use client";

import { RefreshCw } from "lucide-react";
import { useActionState } from "react";
import { syncSteamAction, type SyncState } from "@/app/actions/admin";

/** زر "اسحب من Steam الحين" مع حالة التحميل والنتيجة */
export function SyncButton() {
  const [state, action, pending] = useActionState<SyncState>(syncSteamAction, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <button
        type="submit"
        disabled={pending}
        className="flex items-center gap-2 rounded-[10px] bg-accent px-4 py-2 text-sm font-bold text-[#06210f] transition-transform hover:scale-105 disabled:opacity-60"
      >
        <RefreshCw className={`size-4 ${pending ? "animate-spin" : ""}`} aria-hidden="true" />
        {pending ? "جاري السحب من Steam… (حوالي ١٠ ثواني)" : "اسحب آخر التحديثات من Steam"}
      </button>
      {state.message && (
        <span role="status" className={`text-sm ${state.failed ? "text-warn" : "text-accent"}`}>
          {state.message}
        </span>
      )}
    </form>
  );
}

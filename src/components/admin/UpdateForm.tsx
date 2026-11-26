"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { saveUpdateAction, type AdminFormState } from "@/app/actions/admin";
import { btn, btnGhost } from "./AdminShell";
import { CATEGORY_OPTIONS, SelectField, SIZE_OPTIONS, TextArea, TextField } from "./fields";

export type UpdateFormValues = {
  id?: string;
  source: "STEAM" | "MANUAL";
  gameId: string;
  title: string;
  publishedAtIso: string | null;
  isUpcoming: boolean;
  category: string;
  size: string;
  summaryAr: string;
  originalText: string;
  sourceUrl: string;
  imageUrl: string;
};

/** يحوّل تاريخ ISO لقيمة datetime-local بتوقيت المتصفح */
function toLocalInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function UpdateForm({ initial, games }: { initial: UpdateFormValues; games: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(saveUpdateAction, {});
  const v = state.values;
  const e = state.errors ?? {};
  const steam = initial.source === "STEAM";

  // التاريخ والتوقيت يتحسبون في المتصفح (السيرفر ما يعرف توقيت جهازك)
  const [local, setLocal] = useState<{ date: string; tz: string } | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- قيم تعتمد على توقيت المتصفح، تنحسب بعد أول عرض
    setLocal({
      date: initial.publishedAtIso ? toLocalInput(initial.publishedAtIso) : "",
      tz: String(new Date().getTimezoneOffset()),
    });
  }, [initial.publishedAtIso]);

  const val = (k: keyof UpdateFormValues) => (v?.[k] as string | undefined) ?? String(initial[k] ?? "");

  return (
    // نعيد بناء النموذج بعد كل خطأ عشان القوائم المنسدلة ترجع للقيم اللي اختارها الأدمن
    <form key={state.tries ?? 0} action={action} className="space-y-4 rounded-2xl border border-line bg-panel p-5">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="tzOffset" value={local?.tz ?? "0"} />
      {state.error && <p role="alert" className="rounded-[10px] bg-hot/10 px-3 py-2 text-sm text-hot">{state.error}</p>}
      {steam && (
        <p className="rounded-[10px] border border-[#2d4a5e] bg-[#0f1f2b] px-3 py-2 text-sm text-steam">
          هذا تحديث من Steam: العنوان والتفاصيل الرسمية تنسحب من Steam وما تتعدّل هنا. تقدر تعدّل الملخص العربي والتصنيف والحجم.
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          label="اللعبة"
          name="gameId"
          defaultValue={val("gameId")}
          error={e.gameId}
          disabled={steam}
          options={[{ value: "", label: "— اختر اللعبة —" }, ...games.map((g) => ({ value: g.id, label: g.name }))]}
        />
        <TextField label="العنوان" name="title" required defaultValue={val("title")} error={e.title} readOnly={steam} dir="auto" />
        {local ? (
          <TextField
            label="التاريخ والوقت (بتوقيت جهازك)"
            name="publishedAt"
            type="datetime-local"
            dir="ltr"
            required
            readOnly={steam}
            defaultValue={v?.publishedAt ?? local.date}
            error={e.publishedAt}
          />
        ) : (
          <div className="skeleton h-16 rounded-[10px]" />
        )}
        <label className="flex items-center gap-2 self-end pb-2 text-sm">
          <input
            type="checkbox"
            name="isUpcoming"
            defaultChecked={v ? v.isUpcoming === "on" : initial.isUpcoming}
            disabled={steam}
            className="size-4 accent-[#4ade80]"
          />
          تحديث قادم (يطلع بعدّاد تنازلي في صفحة التحديثات القادمة)
        </label>
        <SelectField label="التصنيف" name="category" defaultValue={val("category")} error={e.category} options={CATEGORY_OPTIONS} />
        <SelectField label="الحجم" name="size" defaultValue={val("size")} error={e.size} options={SIZE_OPTIONS} />
      </div>

      {/* الحقول المعطّلة ما تنرسل، فنرسل قيمها الأصلية مخفية عشان التحقق يمر (السيرفر يتجاهلها لتحديثات Steam) */}
      {steam && (
        <>
          <input type="hidden" name="gameId" value={initial.gameId} />
          <input type="hidden" name="isUpcoming" value={initial.isUpcoming ? "on" : ""} />
        </>
      )}

      <TextArea
        label="الملخص العربي"
        name="summaryAr"
        rows={6}
        defaultValue={val("summaryAr")}
        error={e.summaryAr}
        hint="كل نقطة في سطر يبدأ بـ - ، والخط العريض بين نجمتين: - **الخريطة:** تعديل المداخل"
      />
      {!steam && (
        <>
          <TextArea
            label="التفاصيل (اختياري)"
            name="originalText"
            rows={6}
            dir="auto"
            defaultValue={val("originalText")}
            error={e.originalText}
            hint="نص عادي، وتقدر تحط صورة بهالشكل: [img]https://رابط-الصورة[/img]"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField label="رابط المصدر (اختياري)" name="sourceUrl" dir="ltr" defaultValue={val("sourceUrl")} error={e.sourceUrl} />
            <TextField label="رابط صورة التحديث (اختياري)" name="imageUrl" dir="ltr" defaultValue={val("imageUrl")} error={e.imageUrl} />
          </div>
        </>
      )}
      {steam && (
        <>
          <input type="hidden" name="originalText" value="" />
          <input type="hidden" name="sourceUrl" value="" />
          <input type="hidden" name="imageUrl" value="" />
        </>
      )}

      <div className="flex gap-2">
        <button type="submit" disabled={pending || !local} className={btn}>
          {pending ? "لحظة…" : initial.id ? "حفظ التعديلات" : "إضافة التحديث"}
        </button>
        <Link href="/admin/updates" className={btnGhost}>إلغاء</Link>
      </div>
    </form>
  );
}

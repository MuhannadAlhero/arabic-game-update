"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveGameAction, type AdminFormState } from "@/app/actions/admin";
import { btn, btnGhost } from "./AdminShell";
import { SelectField, TextField } from "./fields";

export type GameFormValues = {
  id?: string;
  name: string;
  slug: string;
  steamAppId: string;
  genre: string;
  aliases: string;
  cover: string;
  imageUrl: string;
};

const COVERS = [
  { value: "slate", label: "رمادي" },
  { value: "amber", label: "برتقالي" },
  { value: "red", label: "أحمر غامق" },
  { value: "crimson", label: "أحمر" },
  { value: "rose", label: "وردي" },
  { value: "emerald", label: "أخضر" },
  { value: "purple", label: "بنفسجي" },
  { value: "yellow", label: "أصفر" },
  { value: "blue", label: "أزرق" },
];

export function GameForm({ initial }: { initial: GameFormValues }) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(saveGameAction, {});
  const v = { ...initial, ...state.values };
  const e = state.errors ?? {};

  return (
    // نعيد بناء النموذج بعد كل خطأ عشان القوائم المنسدلة ترجع للقيم اللي اختارها الأدمن
    <form key={state.tries ?? 0} action={action} className="space-y-4 rounded-2xl border border-line bg-panel p-5">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      {state.error && <p role="alert" className="rounded-[10px] bg-hot/10 px-3 py-2 text-sm text-hot">{state.error}</p>}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField label="اسم اللعبة" name="name" required defaultValue={v.name} error={e.name} />
        <TextField
          label="الرابط"
          name="slug"
          dir="ltr"
          defaultValue={v.slug}
          error={e.slug}
          hint={initial.id ? "تنبيه: لو غيّرت الرابط، الروابط القديمة للعبة ما راح تشتغل" : "حروف إنجليزية صغيرة وشرطات. لو تركته فاضي ينحسب من الاسم الإنجليزي"}
        />
        <TextField
          label="رقم Steam (اختياري)"
          name="steamAppId"
          dir="ltr"
          inputMode="numeric"
          defaultValue={v.steamAppId}
          error={e.steamAppId}
          hint="من رابط اللعبة في متجر Steam: store.steampowered.com/app/الرقم — الصور والتحديثات تنسحب تلقائياً"
        />
        <TextField label="النوع" name="genre" required defaultValue={v.genre} error={e.genre} hint="مثل: تصويب، باتل رويال، تقمص أدوار" />
        <TextField
          label="أسماء البحث"
          name="aliases"
          defaultValue={v.aliases}
          error={e.aliases}
          hint="مفصولة بفواصل، بالعربي والإنجليزي: valo,فالو,فالورانت"
        />
        <SelectField label="لون الغلاف (لو ما فيه صورة)" name="cover" defaultValue={v.cover} options={COVERS} />
      </div>
      <TextField
        label="رابط صورة (للألعاب اللي مو على Steam)"
        name="imageUrl"
        dir="ltr"
        defaultValue={v.imageUrl}
        error={e.imageUrl}
        hint="رابط صورة يبدأ بـ https:// — لو موجودة تنعرض بدل صور Steam"
      />
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className={btn}>
          {pending ? "لحظة…" : initial.id ? "حفظ التعديلات" : "إضافة اللعبة"}
        </button>
        <Link href="/admin/games" className={btnGhost}>إلغاء</Link>
      </div>
    </form>
  );
}

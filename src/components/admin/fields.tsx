// حقول نماذج لوحة التحكم (تشتغل في مكوّنات العميل والسيرفر)

export const inputCls =
  "w-full rounded-[10px] border border-line bg-bg px-3 py-2 text-ink transition-shadow placeholder:text-muted focus:border-accent focus:shadow-[0_0_0_3px_rgba(74,222,128,0.2)] focus:outline-none aria-invalid:border-hot";

type Common = { label: string; name: string; error?: string; hint?: string };

function Wrap({ label, name, error, hint, children }: Common & { children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={`f-${name}`} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && (
        <p id={`f-${name}-err`} className="mt-1 text-sm text-hot">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({ label, name, error, hint, ...props }: Common & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Wrap label={label} name={name} error={error} hint={hint}>
      <input id={`f-${name}`} name={name} className={inputCls} aria-invalid={!!error} aria-describedby={error ? `f-${name}-err` : undefined} {...props} />
    </Wrap>
  );
}

export function TextArea({ label, name, error, hint, ...props }: Common & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Wrap label={label} name={name} error={error} hint={hint}>
      <textarea id={`f-${name}`} name={name} className={`${inputCls} resize-y`} aria-invalid={!!error} {...props} />
    </Wrap>
  );
}

export function SelectField({
  label,
  name,
  error,
  hint,
  options,
  ...props
}: Common & React.SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string }[] }) {
  return (
    <Wrap label={label} name={name} error={error} hint={hint}>
      <select id={`f-${name}`} name={name} className={inputCls} aria-invalid={!!error} {...props}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Wrap>
  );
}

export const CATEGORY_OPTIONS = [
  { value: "SEASON", label: "🏆 موسم جديد" },
  { value: "BALANCE", label: "⚖️ توازن" },
  { value: "PATCH", label: "🔧 إصلاحات" },
  { value: "EXPANSION", label: "🗺️ توسعة" },
  { value: "EVENT", label: "🎉 فعالية" },
  { value: "GENERAL", label: "📦 تحديث عام" },
];

export const SIZE_OPTIONS = [
  { value: "MAJOR", label: "كبير" },
  { value: "MINOR", label: "عادي" },
  { value: "PATCH", label: "إصلاحات صغيرة" },
];

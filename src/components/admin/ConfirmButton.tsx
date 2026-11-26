"use client";

/** زر داخل نموذج يطلب تأكيد قبل الإرسال (للحذف) */
export function ConfirmForm({
  action,
  fields,
  message,
  label,
  className,
}: {
  action: (fd: FormData) => void | Promise<void>;
  fields: Record<string, string>;
  message: string;
  label: string;
  className: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <button type="submit" className={className}>
        {label}
      </button>
    </form>
  );
}

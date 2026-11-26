export function SectionTitle({ children, note, id }: { children: React.ReactNode; note?: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="mb-3.5 mt-7 flex scroll-mt-4 items-center gap-2.5 text-xl font-bold">
      {children}
      {note && <small className="ms-auto text-sm font-normal text-muted">{note}</small>}
    </h2>
  );
}

export function Loading() {
  return <div className="py-10 text-center text-muted">جاري التحميل…</div>;
}

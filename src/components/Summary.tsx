import { Fragment } from "react";

/** يعرض الملخص المكتوب بأسطر "- **عنوان:** نص" كقائمة، بدون HTML خام */
export function Summary({ text }: { text: string }) {
  const lines = text
    .split("\n")
    .map((l) => l.replace(/^\s*-\s*/, "").trim())
    .filter(Boolean);
  return (
    <ul className="my-2 list-disc space-y-1 ps-5">
      {lines.map((line, i) => (
        <li key={i}>
          {line.split(/(\*\*[^*]+\*\*)/).map((part, j) =>
            part.startsWith("**") && part.endsWith("**") ? (
              <b key={j}>{part.slice(2, -2)}</b>
            ) : (
              <Fragment key={j}>{part}</Fragment>
            ),
          )}
        </li>
      ))}
    </ul>
  );
}

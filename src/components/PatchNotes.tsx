import { Fragment } from "react";
import { parseBBCode, type Block, type Inline } from "@/lib/bbcode";

function Inlines({ items }: { items: Inline[] }) {
  return (
    <>
      {items.map((x, i) =>
        x.t === "link" ? (
          <a key={i} href={x.href} target="_blank" rel="noopener noreferrer" className="text-accent2 underline-offset-2 hover:underline">
            {x.v}
          </a>
        ) : x.b && x.i ? (
          <b key={i}><i>{x.v}</i></b>
        ) : x.b ? (
          <b key={i} className="text-white">{x.v}</b>
        ) : x.i ? (
          <i key={i}>{x.v}</i>
        ) : (
          <Fragment key={i}>{x.v}</Fragment>
        ),
      )}
    </>
  );
}

function BlockView({ b }: { b: Block }) {
  switch (b.t) {
    case "h": {
      const cls = "mt-6 mb-2 font-bold text-white first:mt-0";
      if (b.level === 1) return <h2 className={`${cls} text-2xl`}><Inlines items={b.inline} /></h2>;
      if (b.level === 2) return <h3 className={`${cls} text-xl`}><Inlines items={b.inline} /></h3>;
      return <h4 className={`${cls} text-lg`}><Inlines items={b.inline} /></h4>;
    }
    case "p": {
      // عناوين أقسام CS2 تجي بشكل "[ MAPS ]" — نخليها تبان كعنوان
      const only = b.inline.length === 1 && b.inline[0].t === "text" ? b.inline[0].v : null;
      if (only && /^\[\s*[^\]]+\s*\]$/.test(only)) {
        return (
          <h4 className="mt-6 mb-2 inline-block rounded-md bg-accent/15 px-2.5 py-0.5 text-sm font-bold tracking-wide text-accent first:mt-0">
            {only.replace(/^\[\s*|\s*\]$/g, "")}
          </h4>
        );
      }
      return <p className="my-2.5"><Inlines items={b.inline} /></p>;
    }
    case "list": {
      const Tag = b.ordered ? "ol" : "ul";
      return (
        <Tag className={`my-2.5 space-y-1.5 ps-5 ${b.ordered ? "list-decimal" : "list-disc marker:text-accent"}`}>
          {b.items.map((it, i) => (
            <li key={i}><Inlines items={it} /></li>
          ))}
        </Tag>
      );
    }
    case "img":
      return (
        <a href={b.src} target="_blank" rel="noopener noreferrer" className="my-4 block overflow-hidden rounded-xl border border-line">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.src} alt="" loading="lazy" referrerPolicy="no-referrer" className="w-full transition-transform duration-500 hover:scale-[1.02]" />
        </a>
      );
    case "video":
      return (
        <video
          className="my-4 w-full rounded-xl border border-line"
          poster={b.poster ?? undefined}
          controls
          muted
          playsInline
          preload="none"
        >
          {b.webm && <source src={b.webm} type="video/webm" />}
          {b.mp4 && <source src={b.mp4} type="video/mp4" />}
        </video>
      );
    case "youtube":
      return (
        <a
          href={`https://www.youtube.com/watch?v=${b.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative my-4 block overflow-hidden rounded-xl border border-line"
          aria-label="شاهد الفيديو على يوتيوب"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${b.id}/hqdefault.jpg`} alt="" loading="lazy" className="aspect-video w-full object-cover" />
          <span className="absolute inset-0 grid place-items-center bg-black/30 transition-colors group-hover:bg-black/10">
            <span className="grid size-16 place-items-center rounded-full bg-red-600 text-2xl text-white shadow-lg transition-transform group-hover:scale-110">▶</span>
          </span>
        </a>
      );
    case "hr":
      return <hr className="my-6 border-line" />;
  }
}

/** ملاحظات التحديث الرسمية بعد تحويلها: عناوين وقوائم وصور وفيديو */
export function PatchNotes({ raw }: { raw: string }) {
  const blocks = parseBBCode(raw);
  if (blocks.length === 0) return <p className="text-muted">ما فيه تفاصيل لهذا التحديث.</p>;
  return (
    <div dir="ltr" className="text-left text-[15px] leading-7 text-[#c9d1d9] [overflow-wrap:anywhere]">
      {blocks.map((b, i) => (
        <BlockView key={i} b={b} />
      ))}
    </div>
  );
}

// يحوّل نص إعلانات Steam (BBCode) إلى كتل منظّمة نعرضها كمكوّنات React.
// ما نولّد HTML أبداً، فأي نص داخل الإعلان يبقى نص عادي.

export type Inline = { t: "text"; v: string; b?: true; i?: true } | { t: "link"; href: string; v: string };

export type Block =
  | { t: "h"; level: 1 | 2 | 3; inline: Inline[] }
  | { t: "p"; inline: Inline[] }
  | { t: "list"; ordered: boolean; items: Inline[][] }
  | { t: "img"; src: string }
  | { t: "video"; mp4: string | null; webm: string | null; poster: string | null }
  | { t: "youtube"; id: string }
  | { t: "hr" };

const CLAN_IMAGES = "https://clan.akamai.steamstatic.com/images";
const ESC_OPEN = "\u0001";
const ESC_CLOSE = "\u0002";

function safeUrl(url: string | undefined): string | null {
  const u = url?.trim().replace("{STEAM_CLAN_IMAGE}", CLAN_IMAGES);
  return u && /^https?:\/\//i.test(u) ? u : null;
}

/** يقرأ خصائص الوسم: [url="x"] → { _: "x" }، [img src="x"] → { src: "x" } */
function parseAttrs(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  const def = raw.match(/^=\s*"([^"]*)"|^=\s*([^\s\]]+)/);
  if (def) out._ = def[1] ?? def[2];
  for (const m of raw.matchAll(/([a-z0-9_]+)\s*=\s*"([^"]*)"/gi)) out[m[1].toLowerCase()] = m[2];
  return out;
}

function unescape(s: string): string {
  return s.replaceAll(ESC_OPEN, "[").replaceAll(ESC_CLOSE, "]");
}

function trimInline(items: Inline[]): Inline[] {
  const out = items.map((x) => ({ ...x }));
  const first = out[0];
  const last = out[out.length - 1];
  if (first) first.v = first.v.replace(/^\s+/, "");
  if (last) last.v = last.v.replace(/\s+$/, "");
  return out.filter((x) => x.v !== "");
}

const hasText = (items: Inline[]) => items.some((x) => x.v.trim() !== "");

export function parseBBCode(input: string): Block[] {
  const src = input.replaceAll("\\[", ESC_OPEN).replaceAll("\\]", ESC_CLOSE).replace(/\r\n?/g, "\n");
  const blocks: Block[] = [];

  let cur: Inline[] = [];
  let heading: 1 | 2 | 3 | null = null;
  let list: { ordered: boolean; items: Inline[][]; item: Inline[] | null } | null = null;
  const style = { b: 0, i: 0 };
  let link: { href: string | null; v: string } | null = null;
  let imgBuf: string | null = null;

  const target = (): Inline[] => {
    if (list) {
      if (!list.item) list.item = [];
      return list.item;
    }
    return cur;
  };

  const pushInline = (node: Inline) => {
    const arr = target();
    const prev = arr[arr.length - 1];
    if (node.t === "text" && prev?.t === "text" && !!prev.b === !!node.b && !!prev.i === !!node.i) {
      prev.v += node.v;
    } else {
      arr.push(node);
    }
  };

  const textNode = (v: string): Inline => {
    const n: Inline = { t: "text", v };
    if (style.b) n.b = true;
    if (style.i) n.i = true;
    return n;
  };

  const flushPara = () => {
    if (hasText(cur)) {
      const inline = trimInline(cur);
      blocks.push(heading ? { t: "h", level: heading, inline } : { t: "p", inline });
    }
    cur = [];
  };

  const endItem = () => {
    if (list?.item) {
      if (hasText(list.item)) list.items.push(trimInline(list.item));
      list.item = null;
    }
  };

  const endList = () => {
    if (!list) return;
    endItem();
    if (list.items.length) blocks.push({ t: "list", ordered: list.ordered, items: list.items });
    list = null;
  };

  const pushBlock = (b: Block) => {
    endList();
    flushPara();
    blocks.push(b);
  };

  const pushText = (raw: string) => {
    const v = unescape(raw);
    if (imgBuf !== null) {
      imgBuf += v;
      return;
    }
    if (link) {
      link.v += v;
      return;
    }
    if (list || heading) {
      if (list && !list.item && !v.trim()) return;
      pushInline(textNode(v.replace(/\s*\n\s*/g, " ")));
      return;
    }
    v.split(/\n+/).forEach((piece, idx) => {
      if (idx > 0) flushPara();
      if (piece) pushInline(textNode(piece));
    });
  };

  const tagRe = /\[(\/?)([a-z0-9*]+)((?:=|\s)[^\]]*)?\]/gi;
  let last = 0;
  for (const m of src.matchAll(tagRe)) {
    if (m.index > last) pushText(src.slice(last, m.index));
    last = m.index + m[0].length;

    const closing = m[1] === "/";
    const name = m[2].toLowerCase();
    const attrs = parseAttrs(m[3] ?? "");

    switch (name) {
      case "p":
        if (!list) flushPara();
        break;
      case "h1":
      case "h2":
      case "h3":
      case "h4":
      case "h5":
        endList();
        flushPara();
        heading = closing ? null : (Math.min(Number(name[1]), 3) as 1 | 2 | 3);
        break;
      case "b":
      case "strong":
        style.b = Math.max(0, style.b + (closing ? -1 : 1));
        break;
      case "i":
      case "u":
      case "em":
        style.i = Math.max(0, style.i + (closing ? -1 : 1));
        break;
      case "list":
      case "olist":
        if (closing) endList();
        else {
          endList();
          flushPara();
          list = { ordered: name === "olist", items: [], item: null };
        }
        break;
      case "*":
        if (!list) flushPara();
        else {
          endItem();
          if (!closing) list.item = [];
        }
        break;
      case "img":
        if (closing) {
          if (imgBuf !== null) {
            const s = safeUrl(imgBuf);
            imgBuf = null;
            if (s) pushBlock({ t: "img", src: s });
          }
        } else {
          const given = attrs.src ?? attrs._;
          if (given) {
            const s = safeUrl(given);
            if (s) pushBlock({ t: "img", src: s });
          } else imgBuf = "";
        }
        break;
      case "video":
        if (!closing) {
          const mp4 = safeUrl(attrs.mp4);
          const webm = safeUrl(attrs.webm);
          if (mp4 || webm) pushBlock({ t: "video", mp4, webm, poster: safeUrl(attrs.poster) });
        }
        break;
      case "previewyoutube":
        if (!closing) {
          const id = (attrs._ ?? "").split(";")[0];
          if (/^[\w-]{6,20}$/.test(id)) pushBlock({ t: "youtube", id });
        }
        break;
      case "url":
        if (closing) {
          if (link) {
            const l = link;
            link = null;
            if (l.href && l.v.trim()) pushInline({ t: "link", href: l.href, v: l.v });
            else if (l.v) pushText(l.v);
          }
        } else {
          link = { href: safeUrl(attrs._ ?? attrs.url), v: "" };
        }
        break;
      case "hr":
        if (!closing) pushBlock({ t: "hr" });
        break;
      default:
        // وسم غير معروف: نتجاهله ونخلي النص اللي داخله
        break;
    }
  }
  if (last < src.length) pushText(src.slice(last));
  if (link) {
    const l: { v: string } = link;
    link = null;
    pushText(l.v);
  }
  endList();
  flushPara();
  return blocks;
}

const inlineText = (items: Inline[]) => items.map((x) => x.v).join("");

/** نص عادي مختصر للمعاينة في البطاقات */
export function toPlainText(blocks: Block[], max = 200): string {
  const parts: string[] = [];
  for (const b of blocks) {
    if (b.t === "h" || b.t === "p") parts.push(inlineText(b.inline));
    else if (b.t === "list") parts.push(...b.items.map(inlineText));
  }
  const text = parts.map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean).join(" — ");
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** أول صورة في الإعلان (أو غلاف أول فيديو) — تُستخدم صورة للتحديث */
export function firstImage(blocks: Block[]): string | null {
  for (const b of blocks) {
    if (b.t === "img") return b.src;
    if (b.t === "video" && b.poster) return b.poster;
  }
  return null;
}

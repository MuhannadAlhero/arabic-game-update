"use client";

import { useState } from "react";

/**
 * صورة لعبة من رابط خارجي. لو ما فيه رابط أو فشل التحميل، تختفي ويبان التدرّج اللوني تحتها.
 * نستخدم <img> عادي لأن الروابط تجي من Steam أو من الأدمن (روابط متغيرة).
 */
export function GameImage({
  src,
  alt,
  className = "",
  eager = false,
}: {
  src: string | null;
  alt: string;
  className?: string;
  /** للصور اللي تبان أول ما تفتح الصفحة (العرض الرئيسي والبانر) */
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`absolute inset-0 size-full object-cover ${className}`}
    />
  );
}

/** شعار اللعبة فوق الصورة؛ لو ما فيه شعار يبان اسم اللعبة مكتوب */
export function GameLogo({ src, name, className = "" }: { src: string | null; name: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <span className={`font-bold drop-shadow-lg ${className}`}>{name}</span>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)] ${className}`}
    />
  );
}

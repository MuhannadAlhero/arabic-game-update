"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CategoryTag, NewBadge } from "./Badges";
import { GameImage, GameLogo } from "./GameImage";

export type HeroSlide = {
  id: string;
  title: string;
  gameName: string;
  hero: string | null;
  logo: string | null;
  coverClass: string;
  category: string;
  timeAgo: string;
  comments: number;
  isNew: boolean;
};

const INTERVAL = 6000;

/** عرض متحرك لأكبر التحديثات: يتبدّل كل ٦ ثواني، ويوقف لما تمر عليه بالماوس أو مع "تقليل الحركة" */
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), INTERVAL);
    return () => clearInterval(id);
  }, [slides.length, paused]);

  if (slides.length === 0) {
    return <div className="rounded-2xl border border-line bg-panel p-6 text-muted">ما فيه تحديثات للحين.</div>;
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="أبرز التحديثات"
      className="relative min-h-72 min-w-0 overflow-hidden rounded-2xl border border-line"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.map((s, i) => {
        const active = i === index;
        return (
          <Link
            key={s.id}
            href={`/updates/${s.id}`}
            aria-hidden={!active}
            tabIndex={active ? 0 : -1}
            className={`absolute inset-0 flex flex-col justify-end p-6 transition-opacity duration-700 ${active ? "z-10 opacity-100" : "opacity-0"}`}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${s.coverClass}`} />
            <div key={active ? `on-${index}` : "off"} className={`absolute inset-0 ${active ? "kenburns" : ""}`}>
              <GameImage src={s.hero} alt="" eager />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/10" />
            <div className="relative">
              <GameLogo src={s.logo} name={s.gameName} className="mb-3 max-h-16 max-w-56 text-2xl" />
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-gray-300">
                {s.isNew && <NewBadge />}
                <CategoryTag category={s.category} />
                <span>{s.timeAgo}</span>
                <span className="inline-flex items-center gap-1"><MessageCircle className="size-3.5" aria-hidden="true" /> {s.comments}</span>
              </div>
              <h1 dir="auto" className="mt-1.5 text-start text-2xl font-bold sm:text-3xl">
                {s.title}
              </h1>
            </div>
          </Link>
        );
      })}

      {slides.length > 1 && (
        <div className="absolute bottom-4 left-4 z-20 flex gap-1.5">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`عرض ${s.gameName}`}
              aria-current={i === index}
              className={`h-2 rounded-full transition-all duration-300 ${i === index ? "w-7 bg-accent" : "w-2 bg-white/40 hover:bg-white/70"}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

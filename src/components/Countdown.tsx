"use client";

import { useEffect, useState } from "react";
import { countdownParts } from "@/lib/format";

/**
 * عدّاد تنازلي حي. يبدأ من وقت السيرفر (عشان أول عرض يطابق بين السيرفر والمتصفح)،
 * وبعدها يحدّث نفسه كل ثانية بساعة المتصفح.
 */
export function Countdown({ target, serverNow, compact = false }: { target: string; serverNow: string; compact?: boolean }) {
  const [now, setNow] = useState(() => new Date(serverNow));
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- مزامنة مع ساعة المتصفح بعد أول عرض
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const p = countdownParts(new Date(target), now);
  if (p.done) return <span className="text-sm font-bold text-accent">نزل الحين! 🎮</span>;

  const units = [
    { v: p.days, l: "يوم" },
    { v: p.hours, l: "ساعة" },
    { v: p.minutes, l: "دقيقة" },
    { v: p.seconds, l: "ثانية" },
  ];
  const tone = p.urgent ? "text-hot" : "text-accent2";

  return (
    <div
      dir="ltr"
      className={`flex items-center gap-1 ${p.urgent ? "pulse rounded-lg text-hot" : ""}`}
      role="timer"
      aria-label={`باقي ${p.days} يوم و ${p.hours} ساعة و ${p.minutes} دقيقة`}
    >
      {units.map((u, i) => (
        <div key={u.l} className="flex items-center gap-1">
          {i > 0 && <span className={`font-bold ${tone}`}>:</span>}
          <div className={`rounded-md bg-panel2 text-center ${compact ? "min-w-9 px-1 py-0.5" : "min-w-12 px-1.5 py-1"}`}>
            <b className={`block tabular-nums leading-tight ${tone} ${compact ? "text-base" : "text-xl"}`}>
              {String(u.v).padStart(2, "0")}
            </b>
            <span className="block text-[10px] leading-tight text-muted">{u.l}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

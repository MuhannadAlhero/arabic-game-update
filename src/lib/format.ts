const DAY = 24 * 3_600_000;

/** كم يوم باقي على التاريخ (يقرّب للأعلى، وما ينزل تحت الصفر) */
export function daysUntil(date: Date, now: Date = new Date()): number {
  return Math.max(0, Math.ceil((date.getTime() - now.getTime()) / DAY));
}

export type CountdownParts = {
  days: number; hours: number; minutes: number; seconds: number; urgent: boolean; done: boolean;
};

/** الوقت المتبقي مقسّم؛ urgent = أقل من ٢٤ ساعة، done = الوقت فات */
export function countdownParts(target: Date, now: Date = new Date()): CountdownParts {
  const ms = target.getTime() - now.getTime();
  if (ms <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, urgent: false, done: true };
  const s = Math.floor(ms / 1000);
  return {
    days: Math.floor(s / 86_400),
    hours: Math.floor((s % 86_400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    urgent: ms < DAY,
    done: false,
  };
}

const rtf =new Intl.RelativeTimeFormat("ar", { numeric: "auto" });
const steps: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * DAY],
  ["month", 30 * DAY],
  ["week", 7 * DAY],
  ["day", DAY],
  ["hour", 3_600_000],
  ["minute", 60_000],
];

/** "قبل ٣ ساعات" أو "خلال ٥ أيام" */
export function timeAgoAr(date: Date, now: Date = new Date()): string {
  const diff = date.getTime() - now.getTime();
  for (const [unit, ms] of steps) {
    if (Math.abs(diff) >= ms) return rtf.format(Math.round(diff / ms), unit);
  }
  return "الآن";
}

const DAY = 24 * 3_600_000;

/** كم يوم باقي على التاريخ (يقرّب للأعلى، وما ينزل تحت الصفر) */
export function daysUntil(date: Date, now: Date = new Date()): number {
  return Math.max(0, Math.ceil((date.getTime() - now.getTime()) / DAY));
}

const rtf = new Intl.RelativeTimeFormat("ar", { numeric: "auto" });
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

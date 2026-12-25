/**
 * Calendar helpers for fixed-date, weekday-rule, and lunisolar festivals.
 * All checks run in the visitor's local calendar date.
 */

const DAY_MS = 86_400_000;

/** Local calendar midnight timestamp (DST-safe via UTC noon comparison). */
function dayKey(year: number, month: number, day: number): number {
  return Date.UTC(year, month - 1, day);
}

/** True when `date` falls within [startMonth/startDay .. endMonth/endDay], inclusive. */
export function isFixedRange(
  date: Date,
  startMonth: number,
  startDay: number,
  endMonth: number,
  endDay: number,
): boolean {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const cur = m * 100 + d;
  const start = startMonth * 100 + startDay;
  const end = endMonth * 100 + endDay;
  return start <= end ? cur >= start && cur <= end : cur >= start || cur <= end;
}

/**
 * True when `date` falls within `[anchor - daysBefore .. anchor + daysAfter]`
 * for a yearly `[month, day]` table (months are 1-indexed).
 * Checks neighboring years too so windows crossing Dec/Jan work cleanly.
 */
export function isWindowAround(
  date: Date,
  datesByYear: Readonly<Record<number, readonly [number, number]>>,
  daysBefore: number,
  daysAfter: number,
): boolean {
  const y = date.getFullYear();
  const target = dayKey(y, date.getMonth() + 1, date.getDate());
  for (const year of [y - 1, y, y + 1]) {
    const entry = datesByYear[year];
    if (!entry) continue;
    const anchor = dayKey(year, entry[0], entry[1]);
    const diff = Math.round((target - anchor) / DAY_MS);
    if (diff >= -daysBefore && diff <= daysAfter) return true;
  }
  return false;
}

/** Day of month (1-31) for the `nth` occurrence of `weekday` (0=Sun..6=Sat) in 1-indexed `month`. */
export function nthWeekdayOfMonth(
  year: number,
  month: number,
  weekday: number,
  nth: number,
): number {
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const offset = (weekday - firstWeekday + 7) % 7;
  return 1 + offset + (nth - 1) * 7;
}

/** Finds the next date within 370 days (starting from `from`) when `runsOn` returns true. */
export function nextOccurrence(
  runsOn: (day: Date) => boolean,
  from: Date = new Date(),
): Date | undefined {
  const base = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for (let i = 0; i <= 370; i++) {
    const candidate = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate() + i,
    );
    if (runsOn(candidate)) return candidate;
  }
  return undefined;
}

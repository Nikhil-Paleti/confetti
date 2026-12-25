import { isFixedRange } from "./shared/dates";

export const schedule = {
  /** New Year's Eve through January 2. */
  newYear: (day: Date) => isFixedRange(day, 12, 31, 1, 2),
  /** Makar Sankranti / Pongal (Jan 14 – Jan 15). */
  sankranti: (day: Date) => isFixedRange(day, 1, 14, 1, 15),
  /**
   * True from the Monday of Black Friday's week through January 10. A week
   * whose Monday is November 19 or later has the fourth Thursday,
   * Thanksgiving, in it or behind it.
   */
  snow: (now: Date) => {
    const [month, day] = [now.getMonth() + 1, now.getDate()];
    const monday = day - ((now.getDay() + 6) % 7);
    return (
      (month === 11 && monday >= 19) ||
      month === 12 ||
      (month === 1 && day <= 10)
    );
  },
};

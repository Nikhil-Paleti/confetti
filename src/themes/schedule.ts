import {
  isFixedRange,
  isWindowAround,
  nthWeekdayOfMonth,
} from "./shared/dates";

/** Lunar New Year Day 1 (1-indexed [month, day]) for 2025–2036. */
export const LNY_DATES: Readonly<Record<number, readonly [number, number]>> = {
  2025: [1, 29],
  2026: [2, 17],
  2027: [2, 6],
  2028: [1, 26],
  2029: [2, 13],
  2030: [2, 3],
  2031: [1, 23],
  2032: [2, 11],
  2033: [1, 31],
  2034: [2, 19],
  2035: [2, 8],
  2036: [1, 28],
};

/** Rangwali Holi main day (1-indexed [month, day]) for 2025–2036. */
export const HOLI_DATES: Readonly<Record<number, readonly [number, number]>> = {
  2025: [3, 14],
  2026: [3, 4],
  2027: [3, 22],
  2028: [3, 11],
  2029: [3, 1],
  2030: [3, 20],
  2031: [3, 9],
  2032: [3, 27],
  2033: [3, 16],
  2034: [3, 5],
  2035: [3, 24],
  2036: [3, 12],
};

/** Diwali Lakshmi Puja main day (1-indexed [month, day]) for 2025–2036. */
export const DIWALI_DATES: Readonly<Record<number, readonly [number, number]>> =
  {
    2025: [10, 20],
    2026: [11, 8],
    2027: [10, 29],
    2028: [10, 17],
    2029: [11, 5],
    2030: [10, 26],
    2031: [11, 14],
    2032: [11, 2],
    2033: [10, 22],
    2034: [11, 10],
    2035: [10, 30],
    2036: [10, 19],
  };

export const schedule = {
  newYear: (day: Date) => isFixedRange(day, 12, 31, 1, 2),
  sankranti: (day: Date) => isFixedRange(day, 1, 14, 1, 15),
  lunarNewYear: (day: Date) => isWindowAround(day, LNY_DATES, 1, 2),
  valentine: (day: Date) => isFixedRange(day, 2, 14, 2, 14),
  holi: (day: Date) => isWindowAround(day, HOLI_DATES, 1, 0),
  spring: (day: Date) => isFixedRange(day, 3, 20, 4, 10),
  julyFourth: (day: Date) => isFixedRange(day, 7, 4, 7, 4),
  independenceDayIn: (day: Date) => isFixedRange(day, 8, 15, 8, 15),
  halloween: (day: Date) => isFixedRange(day, 10, 25, 10, 31),
  diwali: (day: Date) => isWindowAround(day, DIWALI_DATES, 1, 1),
  thanksgiving: (day: Date) => {
    if (day.getMonth() + 1 !== 11) return false;
    const thu = nthWeekdayOfMonth(day.getFullYear(), 11, 4, 4);
    const d = day.getDate();
    return d === thu || d === thu + 1;
  },
  christmas: (day: Date) => isFixedRange(day, 12, 24, 12, 25),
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

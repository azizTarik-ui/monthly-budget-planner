import type { Day } from './models.ts';

const pad = (n: number) => String(n).padStart(2, '0');

export const toDay = (date: Date): Day =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export function addDays(day: Day, count: number): Day {
  const [y, m, d] = day.split('-').map(Number);
  return toDay(new Date(y, m - 1, d + count));
}

/**
 * Calendar date of a `Date` as `YYYY-MM-DD`.
 *
 * `<input type="date">` bound to a `Date` model produces midnight **UTC**, while
 * `new Date(1990, 4, 12)` is midnight in the **local** time zone. Exact UTC midnight is
 * therefore read in UTC, and everything else in local time.
 *
 * @example
 * toIsoDate(new Date(Date.UTC(1944, 4, 14))); // '1944-05-14'
 * toIsoDate(new Date(1944, 4, 14)); // '1944-05-14'
 */
export function toIsoDate(date: Date): string {
  const isUtcMidnight = date.getTime() % 86_400_000 === 0;
  const [year, month, day] = isUtcMidnight
    ? [date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()]
    : [date.getFullYear(), date.getMonth(), date.getDate()];
  return `${String(year).padStart(4, '0')}-${pad(month + 1)}-${pad(day)}`;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

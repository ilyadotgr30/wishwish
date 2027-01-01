export type CalendarDate = { day: number; month: number; year?: number };
export function formatDate(date: CalendarDate, locale: string) {
  const value = new Date(2000, date.month - 1, date.day);
  if (date.year) value.setFullYear(date.year);
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: date.year ? 'numeric' : undefined,
  }).format(value);
}

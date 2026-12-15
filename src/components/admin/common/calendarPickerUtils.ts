export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export const WEEKDAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

export interface ParsedDate {
  year: number;
  month: number; // 0-indexed (0..11)
  day: number;
}

export interface CalendarCell {
  iso: string;
  day: number;
  inCurrentMonth: boolean;
  disabled: boolean;
}

export function toIsoDate(year: number, month: number, day: number): string {
  const y = String(year).padStart(4, "0");
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTodayIso(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

export function parseIsoDate(value?: string): ParsedDate | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return null;
  }
  return { year: y, month: m - 1, day: d };
}

export function formatDisplayDate(value: string): string {
  const parsed = parseIsoDate(value);
  if (!parsed) return "";
  return `${String(parsed.day).padStart(2, "0")} ${SHORT_MONTHS[parsed.month]} ${parsed.year}`;
}

export function isDateOutOfRange(iso: string, min?: string, max?: string): boolean {
  if (min && /^\d{4}-\d{2}-\d{2}$/.test(min) && iso < min) return true;
  if (max && /^\d{4}-\d{2}-\d{2}$/.test(max) && iso > max) return true;
  return false;
}

export function buildYearOptions(min?: string, max?: string, selectedYear?: number): number[] {
  const currentYear = new Date().getFullYear();
  const minParsed = parseIsoDate(min);
  const maxParsed = parseIsoDate(max);
  let start = minParsed ? minParsed.year : 1940;
  let end = maxParsed ? maxParsed.year : currentYear + 15;
  if (selectedYear !== undefined) {
    if (selectedYear < start) start = selectedYear;
    if (selectedYear > end) end = selectedYear;
  }
  if (start > end) {
    const tmp = start;
    start = end;
    end = tmp;
  }
  const years: number[] = [];
  for (let y = end; y >= start; y -= 1) {
    years.push(y);
  }
  return years;
}

export function buildMonthGrid(
  viewYear: number,
  viewMonth: number,
  min?: string,
  max?: string,
): CalendarCell[] {
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const prevMonthDate = new Date(viewYear, viewMonth, 0);
  const prevYear = prevMonthDate.getFullYear();
  const prevMonth = prevMonthDate.getMonth();
  const daysInPrevMonth = prevMonthDate.getDate();

  const nextMonthDate = new Date(viewYear, viewMonth + 1, 1);
  const nextYear = nextMonthDate.getFullYear();
  const nextMonth = nextMonthDate.getMonth();

  const cells: CalendarCell[] = [];

  for (let i = firstDayOfWeek - 1; i >= 0; i -= 1) {
    const day = daysInPrevMonth - i;
    const iso = toIsoDate(prevYear, prevMonth, day);
    cells.push({ iso, day, inCurrentMonth: false, disabled: isDateOutOfRange(iso, min, max) });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const iso = toIsoDate(viewYear, viewMonth, day);
    cells.push({ iso, day, inCurrentMonth: true, disabled: isDateOutOfRange(iso, min, max) });
  }

  const totalCells = cells.length <= 35 ? 35 : 42;
  let nextDay = 1;
  while (cells.length < totalCells) {
    const iso = toIsoDate(nextYear, nextMonth, nextDay);
    cells.push({ iso, day: nextDay, inCurrentMonth: false, disabled: isDateOutOfRange(iso, min, max) });
    nextDay += 1;
  }

  return cells;
}

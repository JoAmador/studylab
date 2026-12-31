export interface CalendarCell { day: number; current: boolean; }
export function buildCalendarCells(year: number, month: number): CalendarCell[] {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const previousDays = new Date(year, month, 0).getDate();
  const count = Math.ceil((offset + days) / 7) * 7;
  return Array.from({ length: count }, (_, index) => {
    const value = index - offset + 1;
    if (value < 1) return { day: previousDays + value, current: false };
    if (value > days) return { day: value - days, current: false };
    return { day: value, current: true };
  });
}

import { describe, expect, it } from 'vitest';
import { buildCalendarCells } from '../calendar';

describe('calendário do planejamento', () => {
  it('gera todos os dias de fevereiro em ano bissexto', () => {
    const cells = buildCalendarCells(2028, 1);
    expect(cells.filter((cell) => cell.current)).toHaveLength(29);
    expect(cells.length % 7).toBe(0);
  });

  it('começa as semanas na segunda-feira', () => {
    const cells = buildCalendarCells(2027, 0);
    expect(cells.findIndex((cell) => cell.current)).toBe(4);
    expect(cells.filter((cell) => cell.current).map((cell) => cell.day)[0]).toBe(1);
  });
});

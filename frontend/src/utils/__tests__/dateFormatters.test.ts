import { toISODate, formatDisplayDate } from '../dateFormatters';

describe('toISODate', () => {
  it('formatea Date a YYYY-MM-DD', () => {
    const d = new Date(2025, 0, 15);
    expect(toISODate(d)).toBe('2025-01-15');
  });

  it('rellena meses y días con cero', () => {
    expect(toISODate(new Date(2025, 0, 5))).toBe('2025-01-05');
    expect(toISODate(new Date(2025, 8, 9))).toBe('2025-09-09');
  });
});

describe('formatDisplayDate', () => {
  it('retorna vacío para string vacío', () => {
    expect(formatDisplayDate('')).toBe('');
  });

  it('formatea ISO a locale español', () => {
    const result = formatDisplayDate('2025-02-19');
    expect(result).toMatch(/\d{1,2}/);
    expect(result).toMatch(/feb|Feb/);
    expect(result).toMatch(/2025/);
  });
});

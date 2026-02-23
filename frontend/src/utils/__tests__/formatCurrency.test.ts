import { formatAmount, formatAmountParts, formatAmountWithSign } from '../formatCurrency';

describe('formatAmount', () => {
  it('formatea número con 2 decimales', () => {
    expect(formatAmount(100)).toBe('RD$ 100.00');
    expect(formatAmount(1234.5)).toBe('RD$ 1,234.50');
  });

  it('acepta string numérico', () => {
    expect(formatAmount('500.25')).toBe('RD$ 500.25');
  });

  it('retorna RD$ 0.00 para NaN', () => {
    expect(formatAmount(NaN)).toBe('RD$ 0.00');
    expect(formatAmount('invalid')).toBe('RD$ 0.00');
  });

  it('agrupa miles', () => {
    expect(formatAmount(1000000)).toBe('RD$ 1,000,000.00');
  });
});

describe('formatAmountParts', () => {
  it('divide en main y cents', () => {
    expect(formatAmountParts(1234.56)).toEqual({ main: 'RD$ 1,234', cents: '.56' });
  });

  it('maneja números enteros', () => {
    expect(formatAmountParts(100)).toEqual({ main: 'RD$ 100', cents: '.00' });
  });

  it('retorna RD$ 0 y .00 para NaN', () => {
    expect(formatAmountParts('x')).toEqual({ main: 'RD$ 0', cents: '.00' });
  });
});

describe('formatAmountWithSign', () => {
  it('agrega + para crédito', () => {
    expect(formatAmountWithSign(100, 'credit')).toBe('+RD$ 100.00');
  });

  it('agrega − para débito', () => {
    expect(formatAmountWithSign(50, 'debit')).toBe('−RD$ 50.00');
  });
});

import type { TransactionType } from '../types';

export function formatAmount(value: string | number): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return 'RD$ 0.00';
  return 'RD$ ' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatAmountParts(value: string | number): { main: string; cents: string } {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return { main: 'RD$ 0', cents: '.00' };
  const fixed = num.toFixed(2);
  const [whole, decimals] = fixed.split('.');
  const wholeFormatted = parseInt(whole, 10).toLocaleString('en-US');
  return { main: `RD$ ${wholeFormatted}`, cents: `.${decimals}` };
}

export function formatAmountWithSign(value: string | number, type: TransactionType): string {
  const formatted = formatAmount(value);
  const sign = type === 'credit' ? '+' : '−';
  return `${sign}${formatted}`;
}

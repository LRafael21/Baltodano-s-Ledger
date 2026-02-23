export const TRANSACTION_LIMITS = {
  MIN_AMOUNT: 1,
  MAX_AMOUNT: 999_999.99,
} as const;

export const LIMITS_MESSAGE = {
  MIN: 'El monto mínimo es RD$ 1.00',
  MAX: 'El monto máximo por transacción es RD$ 999,999.99',
  DECIMALS: 'Usa máximo 2 decimales',
} as const;

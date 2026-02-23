import { Field, Float, InputType } from '@nestjs/graphql';
import { IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export const TRANSACTION_LIMITS = {
  MIN_AMOUNT: 1,
  MAX_AMOUNT: 999_999.99,
} as const;

@InputType({ description: 'Datos para registrar crédito o débito' })
export class CreditDebitInput {
  @Field(() => Float, {
    description: 'Monto en RD$ (mín 1.00, máx 999,999.99, 2 decimales)',
  })
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El monto debe tener máximo 2 decimales' },
  )
  @Min(TRANSACTION_LIMITS.MIN_AMOUNT, {
    message: 'El monto mínimo es RD$ 1.00',
  })
  @Max(TRANSACTION_LIMITS.MAX_AMOUNT, {
    message: 'El monto máximo por transacción es RD$ 999,999.99',
  })
  amount: number;

  @Field({ nullable: true, description: 'Descripción opcional del movimiento' })
  @IsOptional()
  @IsString()
  description?: string;
}

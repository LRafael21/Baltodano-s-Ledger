import { Field, Float, InputType } from '@nestjs/graphql';
import { IsNumber, IsOptional, IsString, IsUUID, Max, Min } from 'class-validator';
import { TRANSACTION_LIMITS } from './credit-debit.input';

@InputType({ description: 'Datos para transferir entre cuentas del usuario' })
export class TransferInput {
  @Field({ description: 'ID de la cuenta origen (de donde sale el dinero)' })
  @IsUUID('4', { message: 'Cuenta origen inválida' })
  fromAccountId: string;

  @Field({ description: 'ID de la cuenta destino (donde entra el dinero)' })
  @IsUUID('4', { message: 'Cuenta destino inválida' })
  toAccountId: string;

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

  @Field({ nullable: true, description: 'Descripción opcional de la transferencia' })
  @IsOptional()
  @IsString()
  description?: string;
}

import { ObjectType, Field, ID } from '@nestjs/graphql';
import { TransactionType as TxType } from '../../entities/transaction.entity';

@ObjectType({ description: 'Movimiento (crédito o débito) en una cuenta' })
export class TransactionTypeGql {
  @Field(() => ID, { description: 'Identificador único' })
  id: string;

  @Field(() => String, { description: 'ID de la cuenta' })
  accountId: string;

  @Field(() => String, {
    description: 'Tipo: credit (ingreso) o debit (egreso)',
  })
  type: TxType;

  @Field(() => String, { description: 'Monto en RD$' })
  amount: string;

  @Field(() => String, {
    nullable: true,
    description: 'Descripción del movimiento',
  })
  description: string | null;

  @Field(() => String, {
    description: 'Saldo de la cuenta después del movimiento',
  })
  balanceAfter: string;

  @Field(() => Date, { description: 'Fecha y hora del movimiento' })
  createdAt: Date;
}

import { ObjectType, Field } from '@nestjs/graphql';
import { TransactionTypeGql } from './transaction.type';

@ObjectType({ description: 'Resultado de una transferencia entre cuentas' })
export class TransferResult {
  @Field(() => TransactionTypeGql, {
    description: 'Transacción de débito en la cuenta origen',
  })
  debitTransaction: TransactionTypeGql;

  @Field(() => TransactionTypeGql, {
    description: 'Transacción de crédito en la cuenta destino',
  })
  creditTransaction: TransactionTypeGql;
}

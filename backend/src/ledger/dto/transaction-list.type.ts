import { ObjectType, Field, Int } from '@nestjs/graphql';
import { TransactionTypeGql } from './transaction.type';

@ObjectType({ description: 'Lista paginada de transacciones' })
export class TransactionListResult {
  @Field(() => [TransactionTypeGql], {
    description: 'Transacciones de la página actual',
  })
  items: TransactionTypeGql[];

  @Field(() => Int, { description: 'Total de registros (antes de paginar)' })
  total: number;
}

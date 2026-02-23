import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType({ description: 'Resumen de balance de una cuenta' })
export class BalanceSummary {
  @Field({ description: 'ID de la cuenta' })
  accountId: string;

  @Field({ description: 'Saldo actual en RD$' })
  balance: string;

  @Field({ description: 'Suma total de todos los créditos en RD$' })
  totalCredits: string;

  @Field({ description: 'Suma total de todos los débitos en RD$' })
  totalDebits: string;
}

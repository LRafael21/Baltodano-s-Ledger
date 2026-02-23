import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType({ description: 'Cuenta bancaria del usuario' })
export class AccountType {
  @Field(() => ID, { description: 'Identificador único' })
  id: string;

  @Field({ description: 'ID del propietario' })
  userId: string;

  @Field({
    description: 'Número de cuenta (formato: XXXXXXXX-XXXXXXXX-XXXXXXXX)',
  })
  accountNumber: string;

  @Field({ description: 'Saldo actual en RD$' })
  balance: string;

  @Field({ description: 'Estado: active, inactive, blocked' })
  status: string;

  @Field({ description: 'Fecha de creación' })
  createdAt: Date;
}

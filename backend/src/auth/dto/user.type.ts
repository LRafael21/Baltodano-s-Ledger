import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType({ description: 'Usuario del sistema' })
export class UserType {
  @Field(() => ID, { description: 'Identificador único' })
  id: string;

  @Field({ description: 'Nombre de usuario' })
  username: string;

  @Field({ description: 'Correo electrónico' })
  email: string;

  @Field({ description: 'Nombre completo' })
  name: string;

  @Field({ description: 'Fecha de registro' })
  createdAt: Date;
}

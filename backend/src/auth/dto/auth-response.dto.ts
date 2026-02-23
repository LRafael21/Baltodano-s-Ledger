import { ObjectType, Field } from '@nestjs/graphql';
import { UserType } from './user.type';

@ObjectType({ description: 'Respuesta de autenticación (login/register)' })
export class AuthResponse {
  @Field(() => UserType, { description: 'Usuario autenticado' })
  user: UserType;

  @Field({ description: 'Token JWT para autorizar peticiones' })
  accessToken: string;
}

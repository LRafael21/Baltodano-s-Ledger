import { Field, InputType } from '@nestjs/graphql';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

@InputType({ description: 'Credenciales para iniciar sesión' })
export class LoginInput {
  @Field({ description: 'Usuario (solo letras, números y guion bajo)' })
  @IsString()
  @MinLength(1, { message: 'Usuario requerido' })
  @MaxLength(30, { message: 'Usuario inválido' })
  @Matches(/^[a-zA-Z0-9_]+$/, { message: 'Usuario inválido' })
  username: string;

  @Field({ description: 'Contraseña del usuario' })
  @IsString()
  @MinLength(1, { message: 'Contraseña requerida' })
  @MaxLength(128, { message: 'Contraseña inválida' })
  password: string;
}

import { Field, InputType } from '@nestjs/graphql';
import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

@InputType({ description: 'Datos para registro de nuevo usuario' })
export class RegisterInput {
  @Field({ description: 'Nombre de usuario (3-30 caracteres, alfanumérico)' })
  @IsString()
  @MinLength(3, { message: 'El usuario debe tener al menos 3 caracteres' })
  @MaxLength(30, { message: 'El usuario no puede exceder 30 caracteres' })
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: 'El usuario solo puede tener letras, números y guión bajo',
  })
  @Matches(/^[a-zA-Z0-9]/, {
    message: 'El usuario debe comenzar con letra o número',
  })
  username: string;

  @Field({ description: 'Correo electrónico' })
  @IsString()
  @IsEmail({}, { message: 'Correo electrónico inválido' })
  @MaxLength(254, { message: 'Correo electrónico inválido' })
  email: string;

  @Field({ description: 'Nombre completo (2-100 caracteres)' })
  @IsString()
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  @MaxLength(100, { message: 'El nombre no puede exceder 100 caracteres' })
  name: string;

  @Field({
    description: 'Contraseña (8+ caracteres, mayúscula, minúscula y número)',
  })
  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(128, { message: 'La contraseña no puede exceder 128 caracteres' })
  @Matches(/(?=.*[a-z])/, {
    message: 'La contraseña debe tener al menos una letra minúscula',
  })
  @Matches(/(?=.*[A-Z])/, {
    message: 'La contraseña debe tener al menos una letra mayúscula',
  })
  @Matches(/(?=.*[0-9])/, {
    message: 'La contraseña debe tener al menos un número',
  })
  password: string;
}

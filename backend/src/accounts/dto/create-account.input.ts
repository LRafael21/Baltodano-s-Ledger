import { InputType, Field } from '@nestjs/graphql';

@InputType({ description: 'Datos opcionales para crear una cuenta' })
export class CreateAccountInput {
  @Field(() => String, {
    nullable: true,
    description:
      'Etiqueta o tipo de cuenta (reservado para futuras restricciones)',
  })
  label?: string;
}

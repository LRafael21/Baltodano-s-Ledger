import { Field, InputType, Int } from '@nestjs/graphql';
import { IsOptional, IsInt, Min, Max } from 'class-validator';

@InputType({ description: 'Paginación de resultados' })
export class PaginationInput {
  @Field(() => Int, {
    nullable: true,
    defaultValue: 1,
    description: 'Página actual (desde 1)',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1;

  @Field(() => Int, {
    nullable: true,
    defaultValue: 20,
    description: 'Cantidad por página (1-100)',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

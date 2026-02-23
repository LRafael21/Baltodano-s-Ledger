import { Field, InputType } from '@nestjs/graphql';
import { IsOptional, IsDateString, IsEnum } from 'class-validator';
import { TransactionType } from '../../entities/transaction.entity';

@InputType({ description: 'Filtros para listar transacciones' })
export class TransactionFilterInput {
  @Field({
    nullable: true,
    description: 'Fecha desde (Ej. 2025-01-01)',
  })
  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @Field({
    nullable: true,
    description: 'Fecha hasta (ISO 8601 , ej. 2025-01-31)',
  })
  @IsOptional()
  @IsDateString()
  dateTo?: string;

  @Field(() => String, {
    nullable: true,
    description: 'Tipo de movimiento: credit o debit',
  })
  @IsOptional()
  @IsEnum(TransactionType)
  type?: TransactionType;
}

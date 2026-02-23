import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { LedgerService } from './ledger.service';
import { TransactionTypeGql } from './dto/transaction.type';
import { TransactionListResult } from './dto/transaction-list.type';
import { BalanceSummary } from './dto/balance-summary.type';
import { CreditDebitInput } from './dto/credit-debit.input';
import { TransferInput } from './dto/transfer.input';
import { TransferResult } from './dto/transfer-result.type';
import { TransactionFilterInput } from './dto/transaction-filter.input';
import { PaginationInput } from './dto/pagination.input';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../entities/user.entity';

@Resolver()
@UseGuards(GqlAuthGuard)
export class LedgerResolver {
  constructor(private readonly ledgerService: LedgerService) {}

  @Mutation(() => TransactionTypeGql, {
    name: 'credit',
    description: 'Registra un ingreso (crédito) en la cuenta',
  })
  async credit(
    @Args('accountId') accountId: string,
    @Args('input') input: CreditDebitInput,
    @CurrentUser() user: User,
  ) {
    return this.ledgerService.credit(accountId, user.id, input);
  }

  @Mutation(() => TransactionTypeGql, {
    name: 'debit',
    description:
      'Registra un egreso (débito) en la cuenta. Valida saldo suficiente.',
  })
  async debit(
    @Args('accountId') accountId: string,
    @Args('input') input: CreditDebitInput,
    @CurrentUser() user: User,
  ) {
    return this.ledgerService.debit(accountId, user.id, input);
  }

  @Mutation(() => TransferResult, {
    name: 'transfer',
    description: 'Transfiere dinero entre dos cuentas del usuario',
  })
  async transfer(
    @Args('input', { type: () => TransferInput }) input: TransferInput,
    @CurrentUser() user: User,
  ) {
    return this.ledgerService.transfer(user.id, input);
  }

  @Query(() => TransactionListResult, {
    name: 'myTransactions',
    description:
      'Lista transacciones de todas las cuentas del usuario (filtros y paginación)',
  })
  async myTransactions(
    @Args('filter', { nullable: true }) filter: TransactionFilterInput,
    @Args('pagination', { nullable: true }) pagination: PaginationInput,
    @CurrentUser() user: User,
  ) {
    return this.ledgerService.findMyTransactions(
      user.id,
      filter ?? {},
      pagination ?? { page: 1, limit: 30 },
    );
  }

  @Query(() => TransactionListResult, {
    name: 'transactions',
    description: 'Lista transacciones de una cuenta (filtros y paginación)',
  })
  async transactions(
    @Args('accountId') accountId: string,
    @Args('filter', { nullable: true }) filter: TransactionFilterInput,
    @Args('pagination', { nullable: true }) pagination: PaginationInput,
    @CurrentUser() user: User,
  ) {
    return this.ledgerService.findTransactions(
      accountId,
      user.id,
      filter ?? {},
      pagination ?? { page: 1, limit: 20 },
    );
  }

  @Query(() => BalanceSummary, {
    name: 'balanceSummary',
    description: 'Resumen de balance: saldo actual, total créditos y débitos',
  })
  async balanceSummary(
    @Args('accountId') accountId: string,
    @CurrentUser() user: User,
  ) {
    return this.ledgerService.getBalanceSummary(accountId, user.id);
  }
}

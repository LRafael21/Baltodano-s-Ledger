import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Transaction, TransactionType } from '../entities/transaction.entity';
import { Account } from '../entities/account.entity';
import { AccountsService } from '../accounts/accounts.service';
import { CacheService } from '../cache/cache.service';
import { CreditDebitInput, TRANSACTION_LIMITS } from './dto/credit-debit.input';
import { TransferInput } from './dto/transfer.input';
import { TransactionFilterInput } from './dto/transaction-filter.input';
import { PaginationInput } from './dto/pagination.input';
import { BalanceSummary } from './dto/balance-summary.type';
import { TransferResult } from './dto/transfer-result.type';

@Injectable()
export class LedgerService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
    private readonly accountsService: AccountsService,
    private readonly dataSource: DataSource,
    private readonly cache: CacheService,
  ) {}

  async credit(
    accountId: string,
    userId: string,
    input: CreditDebitInput,
  ): Promise<Transaction> {
    await this.accountsService.findOneById(accountId, userId);
    const amount = input.amount;
    if (amount < TRANSACTION_LIMITS.MIN_AMOUNT) {
      throw new BadRequestException(
        `El monto mínimo para ingresos es RD$ ${TRANSACTION_LIMITS.MIN_AMOUNT}.00`,
      );
    }
    if (amount > TRANSACTION_LIMITS.MAX_AMOUNT) {
      throw new BadRequestException(
        `El monto máximo por transacción es RD$ ${TRANSACTION_LIMITS.MAX_AMOUNT.toLocaleString('en-US')}`,
      );
    }
    const result = await this.dataSource.transaction(async (manager) => {
      const account = await manager.findOne(Account, {
        where: { id: accountId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!account) throw new NotFoundException('Cuenta no encontrada');
      const newBalance = (parseFloat(account.balance) + amount).toFixed(2);
      await manager.update(Account, { id: accountId }, { balance: newBalance });
      const tx = manager.create(Transaction, {
        accountId,
        type: TransactionType.CREDIT,
        amount: amount.toFixed(2),
        description: input.description ?? 'Crédito',
        balanceAfter: newBalance,
      });
      return manager.save(tx);
    });
    await this.cache.del(this.cache.balanceSummaryKey(accountId));
    return result;
  }

  async debit(
    accountId: string,
    userId: string,
    input: CreditDebitInput,
  ): Promise<Transaction> {
    await this.accountsService.findOneById(accountId, userId);
    const amount = input.amount;
    if (amount < TRANSACTION_LIMITS.MIN_AMOUNT) {
      throw new BadRequestException(
        `El monto mínimo para egresos es RD$ ${TRANSACTION_LIMITS.MIN_AMOUNT}.00`,
      );
    }
    if (amount > TRANSACTION_LIMITS.MAX_AMOUNT) {
      throw new BadRequestException(
        `El monto máximo por transacción es RD$ ${TRANSACTION_LIMITS.MAX_AMOUNT.toLocaleString('en-US')}`,
      );
    }
    const result = await this.dataSource.transaction(async (manager) => {
      const account = await manager.findOne(Account, {
        where: { id: accountId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!account) throw new NotFoundException('Cuenta no encontrada');
      const current = parseFloat(account.balance);
      if (current < amount) {
        throw new BadRequestException('Saldo insuficiente para este débito');
      }
      const newBalance = (current - amount).toFixed(2);
      await manager.update(Account, { id: accountId }, { balance: newBalance });
      const tx = manager.create(Transaction, {
        accountId,
        type: TransactionType.DEBIT,
        amount: amount.toFixed(2),
        description: input.description ?? 'Débito',
        balanceAfter: newBalance,
      });
      return manager.save(tx);
    });
    await this.cache.del(this.cache.balanceSummaryKey(accountId));
    return result;
  }

  async transfer(userId: string, input: TransferInput): Promise<TransferResult> {
    const { fromAccountId, toAccountId, amount, description } = input;
    if (fromAccountId === toAccountId) {
      throw new BadRequestException('No puedes transferir a la misma cuenta');
    }
    if (amount < TRANSACTION_LIMITS.MIN_AMOUNT) {
      throw new BadRequestException(
        `El monto mínimo para transferencias es RD$ ${TRANSACTION_LIMITS.MIN_AMOUNT}.00`,
      );
    }
    if (amount > TRANSACTION_LIMITS.MAX_AMOUNT) {
      throw new BadRequestException(
        `El monto máximo por transacción es RD$ ${TRANSACTION_LIMITS.MAX_AMOUNT.toLocaleString('en-US')}`,
      );
    }

    const [fromAccount, toAccount] = await Promise.all([
      this.accountsService.findOneById(fromAccountId, userId),
      this.accountsService.findOneById(toAccountId, userId),
    ]);

    const result = await this.dataSource.transaction(async (manager) => {
      const [from, to] = await Promise.all([
        manager.findOne(Account, {
          where: { id: fromAccountId },
          lock: { mode: 'pessimistic_write' },
        }),
        manager.findOne(Account, {
          where: { id: toAccountId },
          lock: { mode: 'pessimistic_write' },
        }),
      ]);
      if (!from) throw new NotFoundException('Cuenta origen no encontrada');
      if (!to) throw new NotFoundException('Cuenta destino no encontrada');

      const fromBalance = parseFloat(from.balance);
      if (fromBalance < amount) {
        throw new BadRequestException('Saldo insuficiente en la cuenta origen');
      }

      const fromNewBalance = (fromBalance - amount).toFixed(2);
      const toNewBalance = (parseFloat(to.balance) + amount).toFixed(2);

      const debitDesc =
        description?.trim() ||
        `Transferencia a •••• ${toAccount.accountNumber.slice(-4)}`;
      const creditDesc =
        description?.trim() ||
        `Transferencia desde •••• ${fromAccount.accountNumber.slice(-4)}`;

      const debitTx = manager.create(Transaction, {
        accountId: fromAccountId,
        type: TransactionType.DEBIT,
        amount: amount.toFixed(2),
        description: debitDesc,
        balanceAfter: fromNewBalance,
      });
      const creditTx = manager.create(Transaction, {
        accountId: toAccountId,
        type: TransactionType.CREDIT,
        amount: amount.toFixed(2),
        description: creditDesc,
        balanceAfter: toNewBalance,
      });

      await manager.update(Account, { id: fromAccountId }, { balance: fromNewBalance });
      await manager.update(Account, { id: toAccountId }, { balance: toNewBalance });
      const savedDebit = await manager.save(debitTx);
      const savedCredit = await manager.save(creditTx);

      return { debitTransaction: savedDebit, creditTransaction: savedCredit };
    });

    await Promise.all([
      this.cache.del(this.cache.balanceSummaryKey(fromAccountId)),
      this.cache.del(this.cache.balanceSummaryKey(toAccountId)),
    ]);

    return result;
  }

  async findMyTransactions(
    userId: string,
    filter: TransactionFilterInput,
    pagination: PaginationInput,
  ): Promise<{ items: Transaction[]; total: number }> {
    const accounts = await this.accountsService.findByUserId(userId);
    const accountIds = accounts.map((a) => a.id);
    if (accountIds.length === 0) return { items: [], total: 0 };

    const qb = this.transactionRepository
      .createQueryBuilder('t')
      .where('t.accountId IN (:...accountIds)', { accountIds });

    if (filter?.type) {
      qb.andWhere('t.type = :type', { type: filter.type });
    }
    if (filter?.dateFrom) {
      const fromDate = `${filter.dateFrom.trim()}T00:00:00.000Z`;
      qb.andWhere('t.createdAt >= :dateFrom', { dateFrom: fromDate });
    }
    if (filter?.dateTo) {
      const toDay = filter.dateTo.trim();
      const [y, m, d] = toDay.split('-').map(Number);
      const nextDay = new Date(Date.UTC(y, m - 1, d + 1, 12, 0, 0, 0));
      const toDateEnd = nextDay.toISOString();
      qb.andWhere('t.createdAt < :dateToEnd', { dateToEnd: toDateEnd });
    }

    const total = await qb.getCount();
    const page = Math.max(1, pagination?.page ?? 1);
    const limit = Math.min(100, Math.max(1, pagination?.limit ?? 30));
    const skip = (page - 1) * limit;

    const items = await qb
      .orderBy('t.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getMany();

    return { items, total };
  }

  async findTransactions(
    accountId: string,
    userId: string,
    filter: TransactionFilterInput,
    pagination: PaginationInput,
  ): Promise<{ items: Transaction[]; total: number }> {
    await this.accountsService.findOneById(accountId, userId);
    const qb = this.transactionRepository
      .createQueryBuilder('t')
      .where('t.accountId = :accountId', { accountId });

    if (filter?.type) {
      qb.andWhere('t.type = :type', { type: filter.type });
    }
    if (filter?.dateFrom) {
      const fromDate = `${filter.dateFrom.trim()}T00:00:00.000Z`;
      qb.andWhere('t.createdAt >= :dateFrom', { dateFrom: fromDate });
    }
    if (filter?.dateTo) {
      const toDay = filter.dateTo.trim();
      const [y, m, d] = toDay.split('-').map(Number);
      const nextDay = new Date(Date.UTC(y, m - 1, d + 1, 12, 0, 0, 0));
      const toDateEnd = nextDay.toISOString();
      qb.andWhere('t.createdAt < :dateToEnd', { dateToEnd: toDateEnd });
    }

    const total = await qb.getCount();
    const page = Math.max(1, pagination?.page ?? 1);
    const limit = Math.min(100, Math.max(1, pagination?.limit ?? 20));
    const skip = (page - 1) * limit;

    const items = await qb
      .orderBy('t.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getMany();

    return { items, total };
  }

  async getBalanceSummary(
    accountId: string,
    userId: string,
  ): Promise<BalanceSummary> {
    const cacheKey = this.cache.balanceSummaryKey(accountId);
    const cached = await this.cache.get<BalanceSummary>(cacheKey);
    if (cached) return cached;

    const account = await this.accountsService.findOneById(accountId, userId);
    const [creditsResult, debitsResult] = await Promise.all([
      this.transactionRepository
        .createQueryBuilder('t')
        .select('COALESCE(SUM(t.amount::decimal), 0)', 'total')
        .where('t.accountId = :accountId', { accountId })
        .andWhere('t.type = :type', { type: TransactionType.CREDIT })
        .getRawOne<{ total: string }>(),
      this.transactionRepository
        .createQueryBuilder('t')
        .select('COALESCE(SUM(t.amount::decimal), 0)', 'total')
        .where('t.accountId = :accountId', { accountId })
        .andWhere('t.type = :type', { type: TransactionType.DEBIT })
        .getRawOne<{ total: string }>(),
    ]);
    const totalCredits = creditsResult?.total ?? '0';
    const totalDebits = debitsResult?.total ?? '0';
    const balance = account.balance;
    const summary: BalanceSummary = {
      accountId,
      balance,
      totalCredits,
      totalDebits,
    };

    await this.cache.set(cacheKey, summary, this.cache.balanceSummaryTtl());
    return summary;
  }
}

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Account, AccountStatus } from '../entities/account.entity';
import { CreateAccountInput } from './dto/create-account.input';
import { randomBytes } from 'crypto';

@Injectable()
export class AccountsService {
  constructor(
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
  ) {}

  private readonly MAX_ACCOUNTS_PER_USER = 3;

  async create(userId: string, _input: CreateAccountInput): Promise<Account> {
    const existing = await this.findByUserId(userId);
    if (existing.length >= this.MAX_ACCOUNTS_PER_USER) {
      throw new BadRequestException(
        'Has alcanzado el límite de cuentas. Para crear más, comunícate con nuestras oficinas.',
      );
    }
    const accountNumber = this.generateAccountNumber();
    const account = this.accountRepository.create({
      userId,
      accountNumber,
      balance: '0',
      status: AccountStatus.ACTIVE,
    });
    return this.accountRepository.save(account);
  }

  async findByUserId(userId: string): Promise<Account[]> {
    return this.accountRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOneById(id: string, userId: string): Promise<Account> {
    const account = await this.accountRepository.findOne({
      where: { id, userId },
    });
    if (!account) throw new NotFoundException('Cuenta no encontrada');
    return account;
  }

  async getBalance(accountId: string, userId: string): Promise<string> {
    const account = await this.findOneById(accountId, userId);
    return account.balance;
  }

  async findOneForLedger(accountId: string): Promise<Account | null> {
    return this.accountRepository.findOne({ where: { id: accountId } });
  }

  async updateBalance(accountId: string, newBalance: string): Promise<Account> {
    await this.accountRepository.update(accountId, { balance: newBalance });
    const account = await this.accountRepository.findOne({
      where: { id: accountId },
    });
    if (!account) throw new NotFoundException('Cuenta no encontrada');
    return account;
  }

  private generateAccountNumber(): string {
    const segment = () =>
      randomBytes(4).readUInt32BE(0).toString().slice(0, 8).padStart(8, '0');
    return `${segment()}-${segment()}-${segment()}`;
  }
}

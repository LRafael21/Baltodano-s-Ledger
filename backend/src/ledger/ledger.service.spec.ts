import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { BadRequestException } from '@nestjs/common';
import { Transaction, TransactionType } from '../entities/transaction.entity';
import { AccountsService } from '../accounts/accounts.service';
import { CacheService } from '../cache/cache.service';
import { LedgerService } from './ledger.service';

describe('LedgerService', () => {
  let service: LedgerService;

  const mockTxRepo = {
    createQueryBuilder: jest.fn(() => ({
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([]),
      getCount: jest.fn().mockResolvedValue(0),
      getRawOne: jest.fn().mockResolvedValue({ total: '0' }),
    })),
  };

  const mockAccountsService = {
    findOneById: jest.fn().mockResolvedValue({ id: 'acc-1', balance: '100' }),
  };

  const mockCacheService = {
    get: jest.fn().mockResolvedValue(null),
    set: jest.fn().mockResolvedValue(undefined),
    del: jest.fn().mockResolvedValue(undefined),
    balanceSummaryKey: jest.fn((id: string) => `balance:summary:${id}`),
    balanceSummaryTtl: jest.fn(() => 60),
  };

  const mockDataSource = {
    transaction: jest.fn((cb: (manager: unknown) => Promise<unknown>) => {
      const manager = {
        findOne: jest.fn(),
        update: jest.fn(),
        create: jest.fn(),
        save: jest.fn(),
      };
      return cb(manager);
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LedgerService,
        { provide: getRepositoryToken(Transaction), useValue: mockTxRepo },
        { provide: AccountsService, useValue: mockAccountsService },
        { provide: DataSource, useValue: mockDataSource },
        { provide: CacheService, useValue: mockCacheService },
      ],
    }).compile();

    service = module.get<LedgerService>(LedgerService);
    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('credit', () => {
    it('debería ejecutar transacción y devolver la transacción creada', async () => {
      let capturedManager: {
        findOne: jest.Mock;
        update: jest.Mock;
        create: jest.Mock;
        save: jest.Mock;
      };
      mockDataSource.transaction.mockImplementation(
        (cb: (m: unknown) => Promise<unknown>) => {
          capturedManager = {
            findOne: jest
              .fn()
              .mockResolvedValue({ id: 'acc-1', balance: '50.00' }),
            update: jest.fn().mockResolvedValue(undefined),
            create: jest.fn((dto: unknown) => dto),
            save: jest.fn().mockResolvedValue({
              id: 'tx-1',
              type: 'credit',
              amount: '10.00',
              balanceAfter: '60.00',
            }),
          };
          return cb(capturedManager);
        },
      );

      const result = await service.credit('acc-1', 'user-1', {
        amount: 10,
        description: 'Test',
      });

      expect(mockDataSource.transaction).toHaveBeenCalled();
      expect(capturedManager!.update).toHaveBeenCalled();
      expect(capturedManager!.save).toHaveBeenCalled();
      expect(result.balanceAfter).toBe('60.00');
    });
  });

  describe('debit', () => {
    it('debería rechazar monto <= 0', async () => {
      await expect(
        service.debit('acc-1', 'user-1', { amount: 0 }),
      ).rejects.toThrow(BadRequestException);
    });

    it('debería rechazar cuando no hay saldo suficiente', async () => {
      mockDataSource.transaction.mockImplementation(
        (cb: (m: unknown) => Promise<unknown>) => {
          const manager = {
            findOne: jest
              .fn()
              .mockResolvedValue({ id: 'acc-1', balance: '5.00' }),
            update: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          };
          return cb(manager);
        },
      );

      await expect(
        service.debit('acc-1', 'user-1', { amount: 10 }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findTransactions', () => {
    it('debería devolver items y total con paginación', async () => {
      const mockItems = [
        {
          id: 'tx-1',
          accountId: 'acc-1',
          type: 'credit',
          amount: '100',
          createdAt: new Date(),
        },
      ];
      mockTxRepo.createQueryBuilder.mockReturnValue({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockItems),
        getCount: jest.fn().mockResolvedValue(1),
        getRawOne: jest.fn().mockResolvedValue({ total: '0' }),
      });

      const result = await service.findTransactions(
        'acc-1',
        'user-1',
        {},
        { page: 1, limit: 10 },
      );

      expect(mockAccountsService.findOneById).toHaveBeenCalledWith(
        'acc-1',
        'user-1',
      );
      expect(result.items).toEqual(mockItems);
      expect(result.total).toBe(1);
    });

    it('debería aplicar filtro type cuando se pasa', async () => {
      const qb = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
        getCount: jest.fn().mockResolvedValue(0),
        getRawOne: jest.fn().mockResolvedValue({ total: '0' }),
      };
      mockTxRepo.createQueryBuilder.mockReturnValue(qb);

      await service.findTransactions(
        'acc-1',
        'user-1',
        { type: TransactionType.CREDIT },
        { page: 1, limit: 10 },
      );

      expect(qb.andWhere).toHaveBeenCalledWith('t.type = :type', {
        type: TransactionType.CREDIT,
      });
    });

    it('debería aplicar filtros dateFrom y dateTo cuando se pasan', async () => {
      const qb = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
        getCount: jest.fn().mockResolvedValue(0),
        getRawOne: jest.fn().mockResolvedValue({ total: '0' }),
      };
      mockTxRepo.createQueryBuilder.mockReturnValue(qb);

      await service.findTransactions(
        'acc-1',
        'user-1',
        { dateFrom: '2025-02-01', dateTo: '2025-02-19' },
        { page: 1, limit: 10 },
      );

      expect(qb.andWhere).toHaveBeenCalledWith('t.createdAt >= :dateFrom', {
        dateFrom: '2025-02-01T00:00:00.000Z',
      });
      expect(qb.andWhere).toHaveBeenCalledWith(
        't.createdAt < :dateToEnd',
        expect.any(Object),
      );
    });
  });

  describe('getBalanceSummary', () => {
    it('debería devolver resumen desde caché si existe', async () => {
      const cached = {
        accountId: 'acc-1',
        balance: '500',
        totalCredits: '1000',
        totalDebits: '500',
      };
      mockCacheService.get.mockResolvedValue(cached);

      const result = await service.getBalanceSummary('acc-1', 'user-1');

      expect(result).toEqual(cached);
      expect(mockCacheService.get).toHaveBeenCalled();
      expect(mockTxRepo.createQueryBuilder).not.toHaveBeenCalled();
    });

    it('debería calcular resumen cuando no hay caché', async () => {
      mockCacheService.get.mockResolvedValue(null);
      mockAccountsService.findOneById.mockResolvedValue({
        id: 'acc-1',
        balance: '100',
      });
      const qbMock = {
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
        getCount: jest.fn().mockResolvedValue(0),
        getRawOne: jest.fn().mockResolvedValue({ total: '50' }),
      };
      mockTxRepo.createQueryBuilder.mockReturnValue(qbMock as never);

      const result = await service.getBalanceSummary('acc-1', 'user-1');

      expect(result.accountId).toBe('acc-1');
      expect(result.balance).toBeDefined();
      expect(mockCacheService.set).toHaveBeenCalled();
    });
  });
});

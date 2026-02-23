import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Account, AccountStatus } from '../entities/account.entity';
import { AccountsService } from './accounts.service';

describe('AccountsService', () => {
  let service: AccountsService;

  const mockRepo = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AccountsService,
        { provide: getRepositoryToken(Account), useValue: mockRepo },
      ],
    }).compile();

    service = module.get<AccountsService>(AccountsService);
    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('debería crear una cuenta con número generado', async () => {
      const userId = 'user-1';
      mockRepo.find.mockResolvedValue([]);
      mockRepo.create.mockImplementation((dto: Partial<Account>) => ({
        ...dto,
      }));
      mockRepo.save.mockImplementation((entity: Partial<Account>) =>
        Promise.resolve({
          id: 'acc-1',
          ...entity,
          createdAt: new Date(),
        } as Account),
      );

      const result = await service.create(userId, {});

      expect(mockRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId,
          balance: '0',
          status: AccountStatus.ACTIVE,
        }),
      );
      expect(mockRepo.save).toHaveBeenCalled();
      expect(result.accountNumber).toMatch(/^\d{8}-\d{8}-\d{8}$/);
    });
  });

  describe('findOneById', () => {
    it('debería lanzar NotFoundException si no existe', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      await expect(service.findOneById('acc-1', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('debería devolver la cuenta si existe y pertenece al usuario', async () => {
      const account = { id: 'acc-1', userId: 'user-1' } as Account;
      mockRepo.findOne.mockResolvedValue(account);

      const result = await service.findOneById('acc-1', 'user-1');
      expect(result).toEqual(account);
    });
  });
});

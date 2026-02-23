import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException, ConflictException } from '@nestjs/common';
import { User } from '../entities/user.entity';
import { AuthService } from './auth.service';

const mockHash = jest.fn(() => Promise.resolve('hashed'));
const mockCompare = jest.fn(() => Promise.resolve(false));
jest.mock('bcryptjs', () => ({
  hash: (...args: unknown[]) => (mockHash as (...a: unknown[]) => unknown)(...args),
  compare: (...args: unknown[]) => (mockCompare as (...a: unknown[]) => unknown)(...args),
}));

describe('AuthService', () => {
  let service: AuthService;

  const createQueryBuilderMock = (getOneResult: unknown = null) => ({
    where: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    getOne: jest.fn().mockResolvedValue(getOneResult),
  });

  const mockUserRepo = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    createQueryBuilder: jest.fn(() => createQueryBuilderMock(null)),
  };

  const mockJwtService = {
    sign: jest.fn(() => 'mock-token'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: mockUserRepo },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('debería registrar usuario y devolver user + accessToken', async () => {
      mockUserRepo.createQueryBuilder.mockImplementation(() =>
        createQueryBuilderMock(null),
      );
      mockUserRepo.create.mockImplementation((dto: Partial<User>) => ({
        id: 'user-1',
        ...dto,
      }));
      mockUserRepo.save.mockResolvedValue({
        id: 'user-1',
        username: 'testuser',
        email: 'a@b.com',
        name: 'Test',
        passwordHash: 'hashed',
      });

      const result = await service.register({
        username: 'testuser',
        email: 'a@b.com',
        name: 'Test',
        password: '123456',
      });

      expect(mockHash).toHaveBeenCalled();
      expect(mockUserRepo.save).toHaveBeenCalled();
      expect(result.accessToken).toBe('mock-token');
      expect(result.user.username).toBe('testuser');
    });

    it('debería lanzar ConflictException si el usuario ya existe', async () => {
      mockUserRepo.createQueryBuilder.mockImplementation(() =>
        createQueryBuilderMock({ id: 'existing', username: 'testuser' }),
      );

      await expect(
        service.register({
          username: 'TestUser',
          email: 'a@b.com',
          name: 'Test',
          password: '123456',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('debería lanzar ConflictException si el correo ya existe', async () => {
      mockUserRepo.createQueryBuilder
        .mockImplementationOnce(() => createQueryBuilderMock(null))
        .mockImplementationOnce(() =>
          createQueryBuilderMock({ id: 'existing', email: 'a@b.com' }),
        );

      await expect(
        service.register({
          username: 'newuser',
          email: 'A@B.com',
          name: 'Test',
          password: '123456',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('debería lanzar UnauthorizedException si el usuario no existe', async () => {
      mockUserRepo.createQueryBuilder.mockImplementation(() =>
        createQueryBuilderMock(null),
      );

      await expect(
        service.login({ username: 'testuser', password: '123456' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('debería devolver user + token si las credenciales son correctas', async () => {
      mockUserRepo.createQueryBuilder.mockImplementation(() =>
        createQueryBuilderMock({
          id: 'user-1',
          username: 'testuser',
          email: 'a@b.com',
          name: 'Test',
          passwordHash: 'hashed',
          createdAt: new Date(),
        }),
      );
      mockCompare.mockResolvedValueOnce(true);

      const result = await service.login({
        username: 'testuser',
        password: '123456',
      });

      expect(mockCompare).toHaveBeenCalledWith('123456', 'hashed');
      expect(result.accessToken).toBe('mock-token');
      expect(result.user.username).toBe('testuser');
    });
  });
});

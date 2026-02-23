import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../entities/user.entity';
import { RegisterInput } from './dto/register.input';
import { LoginInput } from './dto/login.input';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async register(
    input: RegisterInput,
  ): Promise<{ user: User; accessToken: string }> {
    const usernameNorm = input.username.trim().toLowerCase();
    const emailNorm = input.email.trim().toLowerCase();

    const existingByUsername = await this.userRepository
      .createQueryBuilder('u')
      .where('LOWER(u.username) = :username', { username: usernameNorm })
      .getOne();
    if (existingByUsername) {
      throw new ConflictException('El usuario ya está en uso. Elige otro.');
    }

    const existingByEmail = await this.userRepository
      .createQueryBuilder('u')
      .where('LOWER(u.email) = :email', { email: emailNorm })
      .getOne();
    if (existingByEmail) {
      throw new ConflictException('El correo ya está registrado.');
    }
    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = this.userRepository.create({
      username: usernameNorm,
      email: emailNorm,
      name: input.name,
      passwordHash,
    });
    await this.userRepository.save(user);
    const accessToken = this.jwtService.sign({ sub: user.id });
    const { passwordHash: _ph, ...safeUser } = user;
    return { user: safeUser as User, accessToken };
  }

  async login(input: LoginInput): Promise<{ user: User; accessToken: string }> {
    const usernameNorm = input.username.trim().toLowerCase();
    const user = await this.userRepository
      .createQueryBuilder('u')
      .where('LOWER(u.username) = :username', { username: usernameNorm })
      .select([
        'u.id',
        'u.username',
        'u.email',
        'u.name',
        'u.passwordHash',
        'u.createdAt',
      ])
      .getOne();
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    const { passwordHash: _ph, ...safeUser } = user;
    const accessToken = this.jwtService.sign({ sub: user.id });
    return { user: safeUser as User, accessToken };
  }

  async validateUserById(userId: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { id: userId } });
  }
}

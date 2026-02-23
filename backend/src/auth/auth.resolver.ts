import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { RegisterInput } from './dto/register.input';
import { LoginInput } from './dto/login.input';
import { AuthResponse } from './dto/auth-response.dto';

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => AuthResponse, {
    name: 'register',
    description: 'Registra un nuevo usuario y retorna el token de acceso',
  })
  async register(@Args('input') input: RegisterInput) {
    return this.authService.register(input);
  }

  @Mutation(() => AuthResponse, {
    name: 'login',
    description: 'Inicia sesión con usuario y contraseña',
  })
  async login(@Args('input') input: LoginInput) {
    return this.authService.login(input);
  }
}

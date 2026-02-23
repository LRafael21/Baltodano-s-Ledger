import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { AccountType } from './dto/account.type';
import { CreateAccountInput } from './dto/create-account.input';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../entities/user.entity';

@Resolver(() => AccountType)
@UseGuards(GqlAuthGuard)
export class AccountsResolver {
  constructor(private readonly accountsService: AccountsService) {}

  @Mutation(() => AccountType, {
    name: 'createAccount',
    description: 'Crea una nueva cuenta bancaria para el usuario autenticado',
  })
  async createAccount(
    @CurrentUser() user: User,
    @Args('input', { nullable: true }) _input?: CreateAccountInput,
  ) {
    return this.accountsService.create(user.id, _input || {});
  }

  @Query(() => [AccountType], {
    name: 'myAccounts',
    description: 'Lista todas las cuentas del usuario autenticado',
  })
  async myAccounts(@CurrentUser() user: User) {
    return this.accountsService.findByUserId(user.id);
  }

  @Query(() => AccountType, {
    name: 'account',
    description: 'Obtiene el detalle de una cuenta por ID',
  })
  async account(@Args('id') id: string, @CurrentUser() user: User) {
    return this.accountsService.findOneById(id, user.id);
  }

  @Query(() => String, {
    name: 'accountBalance',
    description: 'Consulta el saldo actual de una cuenta',
  })
  async accountBalance(
    @Args('accountId') accountId: string,
    @CurrentUser() user: User,
  ) {
    return this.accountsService.getBalance(accountId, user.id);
  }
}

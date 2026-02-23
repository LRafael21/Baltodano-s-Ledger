import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import configuration from './config/configuration';
import { User } from './entities/user.entity';
import { Account } from './entities/account.entity';
import { Transaction, TransactionType } from './entities/transaction.entity';
import { CacheModule } from './cache/cache.module';
import { AuthModule } from './auth/auth.module';
import { AccountsModule } from './accounts/accounts.module';
import { LedgerModule } from './ledger/ledger.module';
import { HealthModule } from './health/health.module';
import { registerEnumType } from '@nestjs/graphql';
import { WinstonModule } from 'nest-winston';
import { formatGraphQLError } from './common/graphql';
import { appLogger } from './common/logger';
import { loggerConfig } from './config/logger.config';

registerEnumType(TransactionType, {
  name: 'TransactionType',
  description: 'Tipo de movimiento: crédito o débito',
});

@Module({
  imports: [
    WinstonModule.forRoot(loggerConfig),
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('database.host'),
        port: config.get<number>('database.port'),
        username: config.get<string>('database.username'),
        password: config.get<string>('database.password'),
        database: config.get<string>('database.database'),
        entities: [User, Account, Transaction],
        synchronize: true,
      }),
      inject: [ConfigService],
    }),
    CacheModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      playground: true,
      introspection: true,
      formatError: (error) => {
        const formatted = formatGraphQLError(error);
        appLogger.warn('GraphQL error', {
          message: formatted.message,
          code: formatted.extensions?.code,
          path: formatted.path,
        });
        return formatted;
      },
      context: ({ req, res }: { req: Request; res: Response }) => ({
        req,
        res,
      }),
    }),
    AuthModule,
    AccountsModule,
    LedgerModule,
    HealthModule,
  ],
})
export class AppModule {}

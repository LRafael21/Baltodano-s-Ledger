import type { User } from '../domain';
export type { User, Account, Transaction, TransactionType, BalanceSummary } from '../domain';
export type { PaginatedResult } from '../domain';
export type { TransactionWithAccount, TransactionWithAccountLabel } from '../domain';

export interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
}

export type {
  AuthStackParamList,
  MainTabParamList,
  MainStackParamList,
  LoginScreenProps,
  RegisterScreenProps,
  HomeScreenProps,
  PaymentsScreenProps,
  ProfileScreenProps,
  AccountDetailScreenProps,
  TransactionsScreenProps,
  CreditDebitScreenProps,
  AccountsScreenProps,
} from './navigation';

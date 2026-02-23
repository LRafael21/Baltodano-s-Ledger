import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';

/**
 * Parámetros de las pantallas del stack de autenticación
 */
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

/**
 * Parámetros de las pantallas dentro de las tabs
 */
export type MainTabParamList = {
  Home: undefined;
  Payments: undefined;
  Profile: undefined;
};

/**
 * Parámetros de las pantallas del stack principal (tabs + modales)
 */
export type MainStackParamList = {
  MainTabs: undefined;
  AccountDetail: { accountId: string };
  Transactions: { accountId: string };
  CreditDebit: { accountId?: string; type: 'credit' | 'debit' };
  Transfer: { fromAccountId?: string; toAccountId?: string };
};

// Props para pantallas del AuthStack
export type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;
export type RegisterScreenProps = NativeStackScreenProps<AuthStackParamList, 'Register'>;

// Props para pantallas del MainStack (fuera de tabs)
export type AccountDetailScreenProps = NativeStackScreenProps<MainStackParamList, 'AccountDetail'>;
export type TransactionsScreenProps = NativeStackScreenProps<MainStackParamList, 'Transactions'>;
export type CreditDebitScreenProps = NativeStackScreenProps<MainStackParamList, 'CreditDebit'>;
export type TransferScreenProps = NativeStackScreenProps<MainStackParamList, 'Transfer'>;

// Props para pantallas en el AppNavigator legacy (Accounts, etc.)
export type LegacyStackParamList = {
  Accounts: undefined;
  AccountDetail: { accountId: string };
  Transactions: { accountId: string };
  CreditDebit: { accountId?: string; type: 'credit' | 'debit' };
};
export type AccountsScreenProps = NativeStackScreenProps<LegacyStackParamList, 'Accounts'>;

// Props para pantallas de tabs (composite: tab + stack padre para navigate)
export type HomeScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<MainStackParamList>
>;

export type PaymentsScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Payments'>,
  NativeStackScreenProps<MainStackParamList>
>;

export type ProfileScreenProps = BottomTabScreenProps<MainTabParamList, 'Profile'>;

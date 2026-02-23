import type { Account, Transaction } from './entities';

export interface TransactionWithAccount extends Transaction {
  account?: Account;
}

export interface TransactionWithAccountLabel extends Transaction {
  accountLabel: string;
}

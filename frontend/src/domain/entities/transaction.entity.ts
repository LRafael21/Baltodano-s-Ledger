export type TransactionType = 'credit' | 'debit';

export interface Transaction {
  id: string;
  accountId: string;
  type: TransactionType;
  amount: string;
  description: string | null;
  balanceAfter: string;
  createdAt: string;
}

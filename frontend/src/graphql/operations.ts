import { gql } from '@apollo/client';

export const REGISTER = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      user {
        id
        username
        email
        name
        createdAt
      }
      accessToken
    }
  }
`;

export const LOGIN = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      user {
        id
        username
        email
        name
        createdAt
      }
      accessToken
    }
  }
`;

export const CREATE_ACCOUNT = gql`
  mutation CreateAccount {
    createAccount {
      id
      userId
      accountNumber
      balance
      status
      createdAt
    }
  }
`;

export const MY_ACCOUNTS = gql`
  query MyAccounts {
    myAccounts {
      id
      userId
      accountNumber
      balance
      status
      createdAt
    }
  }
`;

export const ACCOUNT = gql`
  query Account($id: String!) {
    account(id: $id) {
      id
      userId
      accountNumber
      balance
      status
      createdAt
    }
  }
`;

export const ACCOUNT_BALANCE = gql`
  query AccountBalance($accountId: String!) {
    accountBalance(accountId: $accountId)
  }
`;

export const CREDIT = gql`
  mutation Credit($accountId: String!, $input: CreditDebitInput!) {
    credit(accountId: $accountId, input: $input) {
      id
      accountId
      type
      amount
      description
      balanceAfter
      createdAt
    }
  }
`;

export const DEBIT = gql`
  mutation Debit($accountId: String!, $input: CreditDebitInput!) {
    debit(accountId: $accountId, input: $input) {
      id
      accountId
      type
      amount
      description
      balanceAfter
      createdAt
    }
  }
`;

export const TRANSFER = gql`
  mutation Transfer($input: TransferInput!) {
    transfer(input: $input) {
      debitTransaction {
        id
        accountId
        type
        amount
        description
        balanceAfter
        createdAt
      }
      creditTransaction {
        id
        accountId
        type
        amount
        description
        balanceAfter
        createdAt
      }
    }
  }
`;

export const MY_TRANSACTIONS = gql`
  query MyTransactions($filter: TransactionFilterInput, $pagination: PaginationInput) {
    myTransactions(filter: $filter, pagination: $pagination) {
      items {
        id
        accountId
        type
        amount
        description
        balanceAfter
        createdAt
      }
      total
    }
  }
`;

export const TRANSACTIONS = gql`
  query Transactions($accountId: String!, $filter: TransactionFilterInput, $pagination: PaginationInput) {
    transactions(accountId: $accountId, filter: $filter, pagination: $pagination) {
      items {
        id
        accountId
        type
        amount
        description
        balanceAfter
        createdAt
      }
      total
    }
  }
`;

export const BALANCE_SUMMARY = gql`
  query BalanceSummary($accountId: String!) {
    balanceSummary(accountId: $accountId) {
      accountId
      balance
      totalCredits
      totalDebits
    }
  }
`;

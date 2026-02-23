import AccountsScreen from '../AccountsScreen';

jest.mock('../../graphql/operations', () => ({ MY_ACCOUNTS: 'mocked', CREATE_ACCOUNT: 'mocked' }));
jest.mock('@apollo/client/react', () => ({
  useQuery: () => ({ data: { myAccounts: [] }, loading: false, error: null, refetch: jest.fn() }),
  useMutation: () => [jest.fn(), { loading: false }],
}));
jest.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: '1', email: 'user@qik.com', name: 'User', createdAt: new Date().toISOString() },
    logout: jest.fn(),
  }),
}));

describe('AccountsScreen', () => {
  it('exporta un componente por defecto', () => {
    expect(AccountsScreen).toBeDefined();
    expect(typeof AccountsScreen).toBe('function');
  });
});

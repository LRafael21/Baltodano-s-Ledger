import LoginScreen from '../LoginScreen';

jest.mock('../../graphql/operations', () => ({ LOGIN: 'mocked' }));
jest.mock('@apollo/client/react', () => ({
  useMutation: () => [jest.fn(), { loading: false }],
}));
jest.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ login: jest.fn() }),
}));

describe('LoginScreen', () => {
  it('exporta un componente por defecto', () => {
    expect(LoginScreen).toBeDefined();
    expect(typeof LoginScreen).toBe('function');
  });

  it('el módulo de operaciones está mockeado (LOGIN)', () => {
    const ops = require('../../graphql/operations');
    expect(ops.LOGIN).toBe('mocked');
  });
});

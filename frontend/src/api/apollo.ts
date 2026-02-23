import { ApolloClient, InMemoryCache, createHttpLink, ApolloLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { ErrorLink } from '@apollo/client/link/error';
import { ServerError } from '@apollo/client/errors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config';

const STORAGE_KEY = 'qik_token';

export const getStoredToken = (): Promise<string | null> => AsyncStorage.getItem(STORAGE_KEY);

export const setStoredToken = (token: string | null): Promise<void> =>
  token ? AsyncStorage.setItem(STORAGE_KEY, token) : AsyncStorage.removeItem(STORAGE_KEY);

/** Callback cuando el backend responde 401 (token inválido/expirado) */
let onUnauthorized: (() => void) | null = null;
export const setOnUnauthorized = (cb: (() => void) | null) => {
  onUnauthorized = cb;
};

const httpLink = createHttpLink({ uri: API_URL });

const authLink = setContext(async (_, { headers }) => {
  const token = await getStoredToken();
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
    },
  };
});

const errorLink = new ErrorLink(({ error }) => {
  const isAuthError =
    (ServerError.is(error) && error.statusCode === 401) ||
    (error &&
      typeof error === 'object' &&
      'message' in error &&
      String((error as Error).message).includes('Unauthorized'));
  if (isAuthError && onUnauthorized) {
    onUnauthorized();
  }
});

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([authLink, errorLink, httpLink]),
  cache: new InMemoryCache(),
});

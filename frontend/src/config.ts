/**
 * Configuración de la API.
 * EXPO_PUBLIC_API_URL debe definirse en .env .
 * Sin esta variable la app no puede conectar al backend.
 */
function getApiUrl(): string {
  const env =
    typeof process !== 'undefined' ? (process as { env?: Record<string, string | undefined> }).env : undefined;
  const url = env?.EXPO_PUBLIC_API_URL;
  if (typeof url === 'string' && url.trim()) return url.trim();
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    console.warn(
      '[config] EXPO_PUBLIC_API_URL no está definida. Crea un archivo .env con:\nEXPO_PUBLIC_API_URL=http://TU_IP:3000/graphql',
    );
    return 'http://localhost:3000/graphql';
  }
  throw new Error(
    'EXPO_PUBLIC_API_URL es obligatoria. Crea un archivo .env con esta variable .',
  );
}

export const API_URL: string = getApiUrl();

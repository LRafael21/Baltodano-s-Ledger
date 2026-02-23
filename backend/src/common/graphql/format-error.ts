import type { GraphQLFormattedError } from 'graphql';

/** Códigos de error GraphQL para el cliente */
export const GraphQLErrorCode = {
  BAD_REQUEST: 'BAD_REQUEST',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  BAD_USER_INPUT: 'BAD_USER_INPUT',
  GRAPHQL_VALIDATION_FAILED: 'GRAPHQL_VALIDATION_FAILED',
} as const;

export type GraphQLErrorCodeType =
  (typeof GraphQLErrorCode)[keyof typeof GraphQLErrorCode];

const STATUS_TO_CODE: Record<number, GraphQLErrorCodeType> = {
  400: GraphQLErrorCode.BAD_REQUEST,
  401: GraphQLErrorCode.UNAUTHORIZED,
  403: GraphQLErrorCode.FORBIDDEN,
  404: GraphQLErrorCode.NOT_FOUND,
  409: GraphQLErrorCode.CONFLICT,
};

function statusToCode(statusCode: number): GraphQLErrorCodeType {
  return STATUS_TO_CODE[statusCode] ?? GraphQLErrorCode.INTERNAL_SERVER_ERROR;
}

interface ExceptionPayload {
  statusCode?: number;
  message?: string | string[];
  error?: string;
}

interface NestException {
  response?: ExceptionPayload;
  statusCode?: number;
  message?: string | string[];
}

/**
 * Extrae el mensaje legible de una excepción NestJS.
 * Soporta message como string o array (validación class-validator).
 */
function extractMessage(
  message: string | string[] | undefined,
  fallback: string,
): string {
  if (!message) return fallback;
  if (Array.isArray(message)) {
    return message.length > 0 ? message[0] : fallback;
  }
  return message;
}

export function formatGraphQLError(
  error: GraphQLFormattedError,
): GraphQLFormattedError {
  const originalError = error.extensions?.exception as
    | NestException
    | undefined;
  const response = originalError?.response;
  const statusCode = response?.statusCode ?? originalError?.statusCode;
  const rawMessage = response?.message ?? originalError?.message;

  const message = extractMessage(rawMessage, error.message);

  const code: GraphQLErrorCodeType =
    (error.extensions?.code as GraphQLErrorCodeType) ??
    (statusCode
      ? statusToCode(statusCode)
      : GraphQLErrorCode.INTERNAL_SERVER_ERROR);

  const extensions: Record<string, unknown> = {
    ...error.extensions,
    code,
    ...(statusCode && { statusCode }),
  };

  // No exponer stacktrace en producción
  // if (process.env.NODE_ENV === 'production') {
  //   delete extensions.stacktrace;
  //   delete extensions.exception;
  // }

  return {
    message,
    locations: error.locations,
    path: error.path,
    extensions,
  };
}

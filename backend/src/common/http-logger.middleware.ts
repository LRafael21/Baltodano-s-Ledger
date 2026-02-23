import type { Request, Response, NextFunction } from 'express';
import { appLogger } from './logger';

/**
 * Middleware que registra peticiones HTTP de forma estructurada.
 * Para GraphQL solo registra POST /graphql (sin el body completo por privacidad).
 */
export function httpLoggerMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const meta: Record<string, unknown> = {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: duration,
    };

    const body = req.body as { operationName?: string } | undefined;
    if (req.path === '/graphql' && body?.operationName) {
      meta.operationName = body.operationName;
    }

    const level =
      res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
    appLogger.log(level, `${req.method} ${req.path} ${res.statusCode}`, meta);
  });

  next();
}

import * as winston from 'winston';

const isProd = process.env.NODE_ENV === 'production';

export const appLogger = winston.createLogger({
  defaultMeta: { service: 'baltodano-accounts-ledger' },
  level: process.env.LOG_LEVEL ?? (isProd ? 'info' : 'debug'),
  format: isProd
    ? winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json(),
      )
    : winston.format.combine(
        winston.format.timestamp({ format: 'HH:mm:ss' }),
        winston.format.colorize(),
        winston.format.printf((info) => {
          const { timestamp, level, message, ...meta } = info;
          const metaStr = Object.keys(meta).length
            ? ` ${JSON.stringify(meta)}`
            : '';
          return `[${String(timestamp)}] ${String(level)}: ${String(message)}${metaStr}`;
        }),
      ),
  transports: [new winston.transports.Console()],
});

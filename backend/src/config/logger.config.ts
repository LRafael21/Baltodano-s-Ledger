import { WinstonModuleOptions } from 'nest-winston';
import * as winston from 'winston';

const isProd = process.env.NODE_ENV === 'production';

export const loggerConfig: WinstonModuleOptions = {
  defaultMeta: { service: 'baltodano-accounts-ledger' },
  transports: [
    new winston.transports.Console({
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
              const { timestamp, level, message, context, ...meta } = info;
              const metaStr = Object.keys(meta).length
                ? ` ${JSON.stringify(meta)}`
                : '';
              const ctx =
                context != null
                  ? `[${typeof context === 'string' ? context : JSON.stringify(context)}] `
                  : '';
              return `[${String(timestamp)}] ${String(level)}: ${ctx}${String(message)}${metaStr}`;
            }),
          ),
    }),
  ],
  level: process.env.LOG_LEVEL ?? (isProd ? 'info' : 'debug'),
};

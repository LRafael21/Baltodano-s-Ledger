import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

const BALANCE_SUMMARY_TTL = 60; // segundos

@Injectable()
export class CacheService implements OnModuleDestroy {
  private redis: Redis | null = null;

  constructor(private readonly config: ConfigService) {
    try {
      const host = this.config.get<string>('redis.host', 'localhost');
      const port = this.config.get<number>('redis.port', 6379);
      this.redis = new Redis({
        host,
        port,
        maxRetriesPerRequest: 2,
        retryStrategy: () => null,
        lazyConnect: true,
      });
      this.redis.on('error', () => {
        // Redis no disponible: operaciones fallarán y devolverán null
      });
    } catch {
      this.redis = null;
    }
  }

  async onModuleDestroy() {
    if (this.redis) {
      await this.redis.quit();
      this.redis = null;
    }
  }

  private get client(): Redis | null {
    return this.redis;
  }

  async get<T>(key: string): Promise<T | null> {
    if (!this.client) return null;
    try {
      const val = await this.client.get(key);
      return val ? (JSON.parse(val) as T) : null;
    } catch {
      return null;
    }
  }

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    if (!this.client) return;
    try {
      const serialized = JSON.stringify(value);
      if (ttlSeconds) {
        await this.client.setex(key, ttlSeconds, serialized);
      } else {
        await this.client.set(key, serialized);
      }
    } catch {
      // ignore
    }
  }

  async del(key: string): Promise<void> {
    if (!this.client) return;
    try {
      await this.client.del(key);
    } catch {
      // ignore
    }
  }

  balanceSummaryKey(accountId: string): string {
    return `balance:summary:${accountId}`;
  }

  balanceSummaryTtl(): number {
    return BALANCE_SUMMARY_TTL;
  }
}

import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private connected = false;
  constructor() {
    const env = (process.env.NODE_ENV || 'development').toLowerCase();
    super({
      log:
        env === 'production'
          ? ['warn', 'error']
          : ['query', 'info', 'warn', 'error'],
    });
  }

  async onModuleInit() {
    if (process.env.PRISMA_SKIP_CONNECT === 'true') {
      return;
    }
    try {
      await this.$connect();
      this.connected = true;
    } catch {
      // Allow app to boot even if DB is unreachable (useful in CI/dev without DB)
      // Queries will still fail at runtime.
    }
  }

  async onModuleDestroy() {
    if (this.connected) {
      await this.$disconnect();
    }
  }
}

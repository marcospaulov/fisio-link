import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/client';
import dotenv from 'dotenv';
import { join } from 'node:path';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private pool: Pool;

  constructor(private configService: ConfigService) {
    const envPath = join(__dirname, '../../../../.env');
    const envLocalPath = join(__dirname, '../../../../.env.local');
    dotenv.config({ path: envPath });
    dotenv.config({ path: envLocalPath });

    const connectionString =
      configService.get<string>('DATABASE_URL') || process.env.DATABASE_URL;

    if (!connectionString || typeof connectionString !== 'string') {
      throw new Error(
        'DATABASE_URL não encontrada. Verifique o arquivo .env na raiz do projeto e reinicie o backend.',
      );
    }

    const pool = new Pool({
      connectionString,
    });
    const adapter = new PrismaPg(pool);

    super({ adapter });
    this.pool = pool;
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
    await this.pool.end();
  }
}

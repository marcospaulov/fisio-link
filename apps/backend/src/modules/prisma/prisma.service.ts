import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
// @ts-expect-error - Prisma client types are generated at build time
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit(): Promise<void> {
    // @ts-expect-error - $connect is part of PrismaClient but may not be recognized if not generated
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    // @ts-expect-error - $disconnect is part of PrismaClient but may not be recognized if not generated
    await this.$disconnect();
  }
}

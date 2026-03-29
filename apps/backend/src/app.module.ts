import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { ClerkModule } from './clerk/clerk.module';
import { PrismaModule } from './prisma/prisma.module';
import { SyncModule } from './sync/sync.module';
import { AuthModule } from './auth/auth.module';
import { AgendaModule } from './agenda/agenda.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'], // Dependendo de onde as chaves Clerk estao
    }),
    ClerkModule,
    PrismaModule,
    SyncModule,
    AuthModule,
    AgendaModule,
  ],
  controllers: [AppController],
  providers: [],
})
export class AppModule {}

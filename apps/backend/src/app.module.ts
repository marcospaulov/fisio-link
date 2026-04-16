import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthModule } from './modules/health/health.module';
import { PrismaModule } from './modules/prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { WebhooksModule } from './modules/webhooks/webhooks.module';
import { UsersModule } from './modules/users/users.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { AgendamentosModule } from './modules/agendamentos/agendamentos.module';
import { DisponibilidadeModule } from './modules/disponibilidade/disponibilidade.module';
import { AvaliacoesModule } from './modules/avaliacoes/avaliacoes.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env', '../.env.local', '../.env'],
      expandVariables: true,
    }),
    PrismaModule,
    AuthModule,
    HealthModule,
    WebhooksModule,
    UsersModule,
    DashboardModule,
    AgendamentosModule,
    DisponibilidadeModule,
    AvaliacoesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

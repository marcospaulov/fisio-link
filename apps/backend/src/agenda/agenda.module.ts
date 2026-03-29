import { Module } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { AuthModule } from '../auth/auth.module';
import { SyncModule } from '../sync/sync.module';
import { AgendaController } from './agenda.controller';
import { AgendaService } from './agenda.service';

@Module({
  imports: [AuthModule, SyncModule],
  controllers: [AgendaController],
  providers: [AgendaService, AuthGuard],
})
export class AgendaModule {}
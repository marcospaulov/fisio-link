import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { ProfessionalsController } from './professionals.controller';
import { UsersService } from './users.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [UsersController, ProfessionalsController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}

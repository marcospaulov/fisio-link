import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { createClerkClient } from '@clerk/backend';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: 'CLERK_CLIENT',
      useFactory: (configService: ConfigService) => {
        return createClerkClient({
          secretKey: configService.get<string>('CLERK_SECRET_KEY'),
          publishableKey: configService.get<string>('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY'),
        });
      },
      inject: [ConfigService],
    },
  ],
  exports: ['CLERK_CLIENT'],
})
export class ClerkModule {}

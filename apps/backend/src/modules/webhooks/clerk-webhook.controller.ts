import {
  Controller,
  Post,
  Req,
  Headers,
  InternalServerErrorException,
  Logger,
  RawBodyRequest,
  HttpCode,
  BadRequestException,
} from '@nestjs/common';
import type { Request } from 'express';
import { Webhook } from 'svix';
import { ClerkWebhookService, ClerkUserPayload } from './clerk-webhook.service';
import { ConfigService } from '@nestjs/config';

interface ClerkWebhookEvent {
  data: ClerkUserPayload;
  object: 'event';
  type: string;
}

@Controller('api/webhooks/clerk')
export class ClerkWebhookController {
  private readonly logger = new Logger(ClerkWebhookController.name);

  constructor(
    private readonly clerkWebhookService: ClerkWebhookService,
    private readonly configService: ConfigService,
  ) {}

  @Post()
  @HttpCode(200)
  async handleWebhook(
    @Req() req: Request,
    @Headers('svix-id') svixId: string,
    @Headers('svix-timestamp') svixTimestamp: string,
    @Headers('svix-signature') svixSignature: string,
  ) {
    const rawReq = req as unknown as RawBodyRequest<Request>;
    if (!svixId || !svixTimestamp || !svixSignature) {
      throw new BadRequestException('Faltam cabeçalhos do Svix');
    }

    // Get the raw body required by Svix
    const body = rawReq.rawBody ? rawReq.rawBody.toString('utf8') : '';

    // Get the secret
    const webhookSecret = this.configService.get<string>(
      'CLERK_WEBHOOK_SECRET',
    );

    if (!webhookSecret) {
      this.logger.error('CLERK_WEBHOOK_SECRET is not configured');
      throw new InternalServerErrorException(
        'Webhook secret is not configured',
      );
    }

    const wh = new Webhook(webhookSecret);

    let evt: ClerkWebhookEvent;

    try {
      evt = wh.verify(body, {
        'svix-id': svixId,
        'svix-timestamp': svixTimestamp,
        'svix-signature': svixSignature,
      }) as ClerkWebhookEvent;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logger.error(`Error verifying webhook: ${message}`);
      throw new BadRequestException('Erro de verificação da assinatura');
    }

    const { id } = evt.data;
    const eventType = evt.type;

    this.logger.log(
      `Webhook triggered with ID ${id} and event type ${eventType}`,
    );

    try {
      await this.clerkWebhookService.handleUserEvent(eventType, evt.data);
      return { success: true };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Error processing webhook: ${message}`);
      throw new InternalServerErrorException('Internal Server Error');
    }
  }
}

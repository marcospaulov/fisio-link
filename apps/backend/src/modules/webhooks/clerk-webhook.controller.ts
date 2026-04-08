import { Controller, Post, Req, Headers, InternalServerErrorException, Logger, RawBodyRequest, HttpCode, BadRequestException } from '@nestjs/common';
import { Request } from 'express';
import { Webhook } from 'svix';
import { ClerkWebhookService } from './clerk-webhook.service';
import { ConfigService } from '@nestjs/config';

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
    @Req() req: any,
    @Headers('svix-id') svixId: string,
    @Headers('svix-timestamp') svixTimestamp: string,
    @Headers('svix-signature') svixSignature: string,
  ) {
    const rawReq = req as RawBodyRequest<Request>;
    if (!svixId || !svixTimestamp || !svixSignature) {
      throw new BadRequestException('Faltam cabeçalhos do Svix');
    }

    // Get the raw body required by Svix
    const body = rawReq.rawBody ? rawReq.rawBody.toString('utf8') : '';

    // Get the secret
    const webhookSecret = this.configService.get<string>('CLERK_WEBHOOK_SECRET');

    if (!webhookSecret) {
      this.logger.error('CLERK_WEBHOOK_SECRET is not configured');
      throw new InternalServerErrorException('Webhook secret is not configured');
    }

    const wh = new Webhook(webhookSecret);

    let evt: any;

    try {
      evt = wh.verify(body, {
        'svix-id': svixId,
        'svix-timestamp': svixTimestamp,
        'svix-signature': svixSignature,
      });
    } catch (err: any) {
      this.logger.error('Error verifying webhook:', err.message);
      throw new BadRequestException('Erro de verificação da assinatura');
    }

    const { id } = evt.data;
    const eventType = evt.type;

    this.logger.log(`Webhook triggered with ID ${id} and event type ${eventType}`);

    try {
      await this.clerkWebhookService.handleUserEvent(eventType, evt.data);
      return { success: true };
    } catch (error: any) {
      this.logger.error(`Error processing webhook: ${error.message}`);
      throw new InternalServerErrorException('Internal Server Error');
    }
  }
}


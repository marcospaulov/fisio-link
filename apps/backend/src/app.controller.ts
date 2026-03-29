import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Health')
@Controller('health')
export class AppController {
  @Get()
  @ApiOperation({ summary: 'Verifica se a API está ativa' })
  @ApiOkResponse({
    description: 'API operacional',
    schema: {
      example: { status: 'Backend operacional - FisioLink' },
    },
  })
  getHealth() {
    return { status: 'Backend operacional - FisioLink' };
  }
}

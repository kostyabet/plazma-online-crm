import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('health')
@Controller()
export class AppController {
  /** Health-check для Docker/Dokploy. */
  @Get('health')
  @ApiOperation({ summary: 'Health-check', description: 'Проверка живости сервиса.' })
  health(): { status: string; service: string } {
    return { status: 'ok', service: 'buyer-cabinet-api' };
  }
}

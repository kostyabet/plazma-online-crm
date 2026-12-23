import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  /** Health-check для Docker/Dokploy. */
  @Get('health')
  health(): { status: string; service: string } {
    return { status: 'ok', service: 'buyer-cabinet-api' };
  }
}

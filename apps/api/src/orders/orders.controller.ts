import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import type { Order, OrderSummary } from '@plazma/shared';
import { OrdersService } from './orders.service';
import { UpdateStatusDto } from './dto/update-status.dto';

@ApiTags('orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @ApiOperation({
    summary: 'Список демо-заявок',
    description: 'Краткие карточки заявок для навигации между демо-состояниями.',
  })
  @ApiOkResponse({ description: 'Массив кратких карточек заявок.' })
  findAll(): Promise<OrderSummary[]> {
    return this.ordersService.findAll();
  }

  @Get(':number')
  @ApiOperation({
    summary: 'Заявка по номеру',
    description:
      'Полная заявка: реквизиты, позиции, счёт, события, уведомления и посчитанные итоги. ' +
      'Доступ по прямой ссылке без логина.',
  })
  @ApiParam({ name: 'number', example: '853933', description: 'Номер заявки' })
  @ApiOkResponse({ description: 'Полная заявка.' })
  findOne(@Param('number') number: string): Promise<Order> {
    return this.ordersService.findOne(number);
  }

  @Patch(':number/status')
  @ApiOperation({
    summary: 'Сменить статус (demo)',
    description:
      'Меняет статус обработки и/или оплаты с валидацией перехода и записью события в таймлайн. ' +
      'Демо-эндпоинт для проверки интерфейса.',
  })
  @ApiParam({ name: 'number', example: '853933', description: 'Номер заявки' })
  @ApiOkResponse({ description: 'Обновлённая заявка.' })
  updateStatus(@Param('number') number: string, @Body() dto: UpdateStatusDto): Promise<Order> {
    return this.ordersService.updateStatus(number, dto);
  }
}

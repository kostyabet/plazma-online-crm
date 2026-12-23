import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import type { Order, OrderSummary } from '@plazma/shared';
import { OrdersService } from './orders.service';
import { UpdateStatusDto } from './dto/update-status.dto';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  /** Список демо-заявок (для навигации между состояниями в кабинете). */
  @Get()
  findAll(): Promise<OrderSummary[]> {
    return this.ordersService.findAll();
  }

  /** Полная заявка по номеру. Доступ по прямой ссылке без логина. */
  @Get(':number')
  findOne(@Param('number') number: string): Promise<Order> {
    return this.ordersService.findOne(number);
  }

  /** Demo: сменить статус обработки и/или оплаты. */
  @Patch(':number/status')
  updateStatus(
    @Param('number') number: string,
    @Body() dto: UpdateStatusDto,
  ): Promise<Order> {
    return this.ordersService.updateStatus(number, dto);
  }
}

import { Controller, Get, Param, Res } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiParam, ApiProduces, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { OrdersService } from '../orders/orders.service';
import { InvoicePdfService } from './invoice-pdf.service';

@ApiTags('invoices')
@Controller('orders/:number/invoice')
export class InvoicesController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly invoicePdf: InvoicePdfService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Скачать PDF-счёт',
    description: 'Генерирует PDF-счёт на лету из данных заявки и отдаёт как attachment.',
  })
  @ApiParam({ name: 'number', example: '853933', description: 'Номер заявки' })
  @ApiProduces('application/pdf')
  @ApiOkResponse({ description: 'PDF-файл счёта.' })
  async download(@Param('number') number: string, @Res() res: Response): Promise<void> {
    const order = await this.ordersService.getEntityByNumber(number);
    const filename = `invoice-${number}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const doc = this.invoicePdf.generate(order);
    doc.pipe(res);
  }
}

import { Controller, Get, Param, Res } from '@nestjs/common';
import type { Response } from 'express';
import { OrdersService } from '../orders/orders.service';
import { InvoicePdfService } from './invoice-pdf.service';

@Controller('orders/:number/invoice')
export class InvoicesController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly invoicePdf: InvoicePdfService,
  ) {}

  /** Генерирует и отдаёт PDF-счёт как attachment. */
  @Get()
  async download(
    @Param('number') number: string,
    @Res() res: Response,
  ): Promise<void> {
    const order = await this.ordersService.getEntityByNumber(number);
    const filename = `invoice-${number}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const doc = this.invoicePdf.generate(order);
    doc.pipe(res);
  }
}

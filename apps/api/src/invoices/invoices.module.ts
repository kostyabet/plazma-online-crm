import { Module } from '@nestjs/common';
import { OrdersModule } from '../orders/orders.module';
import { InvoicesController } from './invoices.controller';
import { InvoicePdfService } from './invoice-pdf.service';

@Module({
  imports: [OrdersModule],
  controllers: [InvoicesController],
  providers: [InvoicePdfService],
})
export class InvoicesModule {}

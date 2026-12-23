import { IsEnum, IsOptional } from 'class-validator';
import { PaymentStatus, ProcessingStatus } from '@prisma/client';

/**
 * DTO demo-эндпоинта смены статуса. Обе оси опциональны и независимы:
 * можно поменять только статус обработки, только оплату, или оба.
 */
export class UpdateStatusDto {
  @IsOptional()
  @IsEnum(ProcessingStatus)
  processingStatus?: ProcessingStatus;

  @IsOptional()
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus;
}

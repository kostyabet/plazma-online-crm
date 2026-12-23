import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { PaymentStatus, ProcessingStatus } from '@prisma/client';

/**
 * DTO demo-эндпоинта смены статуса. Обе оси опциональны и независимы:
 * можно поменять только статус обработки, только оплату, или оба.
 */
export class UpdateStatusDto {
  @ApiPropertyOptional({
    enum: ProcessingStatus,
    description: 'Новый статус обработки (с валидацией допустимого перехода).',
  })
  @IsOptional()
  @IsEnum(ProcessingStatus)
  processingStatus?: ProcessingStatus;

  @ApiPropertyOptional({
    enum: PaymentStatus,
    description: 'Новый статус оплаты.',
  })
  @IsOptional()
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus;
}

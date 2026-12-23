import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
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

  @ApiPropertyOptional({
    description:
      'Demo-режим: пропустить валидацию допустимости перехода статуса обработки. ' +
      'Позволяет панели демо выставить любой статус без 400.',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  force?: boolean;
}

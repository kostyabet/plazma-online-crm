import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { PaymentStatus, ProcessingStatus } from '@prisma/client';

/** Реквизиты плательщика при создании заявки. Обязательно только имя. */
export class CreatePayerDto {
  @ApiProperty({ description: 'Название/имя плательщика.', example: 'ООО «Ромашка»' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ description: 'ИНН.', example: '7700000000' })
  @IsOptional()
  @IsString()
  inn?: string;

  @ApiPropertyOptional({ description: 'КПП.', example: '770001001' })
  @IsOptional()
  @IsString()
  kpp?: string;

  @ApiPropertyOptional({ description: 'Адрес.', example: 'г. Москва' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ description: 'Email.', example: 'buyer@example.com' })
  @IsOptional()
  @IsString()
  email?: string;
}

/** Позиция заявки при создании. Создаётся как pending без поставщика и цены. */
export class CreateOrderItemDto {
  @ApiProperty({ description: 'Наименование со слов покупателя.', example: 'Бумага А4' })
  @IsString()
  @IsNotEmpty()
  clientName!: string;

  @ApiProperty({ description: 'Количество (целое ≥ 1).', example: 5 })
  @IsInt()
  @Min(1)
  quantity!: number;

  @ApiPropertyOptional({ description: 'Единица измерения.', example: 'шт.', default: 'шт.' })
  @IsOptional()
  @IsString()
  unit?: string;
}

/** Тело запроса создания заявки. */
export class CreateOrderDto {
  @ApiPropertyOptional({
    description: 'Номер заявки. Если не указан — сгенерируется уникальный 6-значный.',
    example: '123456',
  })
  @IsOptional()
  @IsString()
  number?: string;

  @ApiProperty({ type: CreatePayerDto, description: 'Реквизиты плательщика.' })
  @ValidateNested()
  @Type(() => CreatePayerDto)
  payer!: CreatePayerDto;

  @ApiPropertyOptional({
    enum: ProcessingStatus,
    default: 'received',
    description: 'Начальный статус обработки.',
  })
  @IsOptional()
  @IsEnum(ProcessingStatus)
  processingStatus?: ProcessingStatus;

  @ApiPropertyOptional({
    enum: PaymentStatus,
    default: 'unpaid',
    description: 'Начальный статус оплаты.',
  })
  @IsOptional()
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus;

  @ApiPropertyOptional({ type: [CreateOrderItemDto], description: 'Позиции заявки.' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items?: CreateOrderItemDto[];
}

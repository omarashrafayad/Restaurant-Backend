import { IsIn, IsInt, IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrderStatus } from '../order-status.js';

export class AcceptOrderDto {
  @ApiPropertyOptional({ example: 45, description: 'Minutes until delivery; defaults to the zone estimate' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(5)
  @Max(300)
  estimatedDeliveryMinutes?: number;
}

export class RejectOrderDto {
  @ApiProperty({ example: 'خارج نطاق التوصيل', description: 'Pick one of settings.rejectionReasons or type a custom one' })
  @IsNotEmpty({ message: 'Rejection reason is required' })
  @IsString()
  @MaxLength(300)
  reason: string;
}

const STAFF_STATUSES = [
  OrderStatus.ACCEPTED,
  OrderStatus.PREPARING,
  OrderStatus.ON_THE_WAY,
  OrderStatus.DELIVERED,
  OrderStatus.CANCELLED,
] as const;

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: STAFF_STATUSES, example: OrderStatus.ACCEPTED })
  @IsIn(STAFF_STATUSES as unknown as string[])
  status: (typeof STAFF_STATUSES)[number];

  @ApiPropertyOptional({
    example: 45,
    description: 'Estimated delivery time in minutes (optional when changing status to accepted)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(5)
  @Max(300)
  estimatedDeliveryMinutes?: number;

  @ApiPropertyOptional({
    example: '60d0fe4f5311236168a109ca',
    description: 'Delivery user ID (required when changing status to on_the_way)',
  })
  @ValidateIf((o) => o.status === OrderStatus.ON_THE_WAY || o.deliveryId !== undefined)
  @IsNotEmpty({ message: 'deliveryId is required when status is on_the_way' })
  @IsMongoId({ message: 'Invalid delivery user ID' })
  deliveryId?: string;

  @ApiPropertyOptional({ example: 'Customer did not answer the phone', description: 'Status change reason in English' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  reason?: string;

  @ApiPropertyOptional({ example: 'العميل لم يرد على الهاتف', description: 'Status change reason in Arabic' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  reasonAr?: string;
}

export class CancelOrderDto {
  @ApiPropertyOptional({ example: 'Ordered by mistake', description: 'Cancellation reason in English' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  reason?: string;

  @ApiPropertyOptional({ example: 'طلب بالخطأ', description: 'Cancellation reason in Arabic' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  reasonAr?: string;
}

export class AddOrderReviewDto {
  @ApiProperty({ example: 5, minimum: 1, maximum: 5 })
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(5)
  ratings: number;

  @ApiPropertyOptional({ example: 'الأكل كان سخن وطعمه جميل' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  comment?: string;
}

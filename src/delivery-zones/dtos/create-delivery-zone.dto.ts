import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDeliveryZoneDto {
  @ApiProperty({ example: 'Madinaty', description: 'Zone name in English' })
  @IsNotEmpty({ message: 'Zone English name is required' })
  @IsString()
  nameEn: string;

  @ApiPropertyOptional({ example: 'مدينتي', description: 'Zone name in Arabic' })
  @IsOptional()
  @IsString()
  nameAr?: string;

  @ApiProperty({ example: 35, description: 'Delivery fee in currency' })
  @IsNotEmpty({ message: 'Delivery fee is required' })
  @Type(() => Number)
  @IsNumber()
  @Min(0, { message: 'Delivery fee cannot be negative' })
  deliveryFee: number;

  @ApiPropertyOptional({ example: 35, default: 40, description: 'Estimated delivery duration in minutes' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(5, { message: 'Estimated delivery time must be at least 5 minutes' })
  estimatedDeliveryMinutes?: number;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: 0, default: 0, description: 'Minimum cart subtotal to deliver to this zone' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0, { message: 'Minimum order amount cannot be negative' })
  minOrderAmount?: number;
}

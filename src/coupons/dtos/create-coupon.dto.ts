import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCouponDto {
  @ApiProperty({ example: 'DISCOUNT20', description: 'Coupon promo code' })
  @IsNotEmpty({ message: 'Coupon code required' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: '20% off on your entire order', description: 'Coupon description in English' })
  @IsOptional()
  @IsString()
  descriptionEn?: string;

  @ApiPropertyOptional({ example: 'خصم 20% على طلبك بالكامل', description: 'Coupon description in Arabic' })
  @IsOptional()
  @IsString()
  descriptionAr?: string;

  @ApiProperty({ example: '2026-12-31T23:59:59.000Z', description: 'Expiry date and time' })
  @IsNotEmpty({ message: 'Coupon expire time required' })
  @IsDateString({}, { message: 'Invalid expire date format' })
  expire: string;

  @ApiProperty({ example: 20, description: 'Discount percentage (1 - 100)' })
  @IsNotEmpty({ message: 'Coupon discount value required' })
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  discount: number;
}

import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CouponDiscountType } from '../schema/coupon.schema.js';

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

  @ApiPropertyOptional({
    enum: CouponDiscountType,
    default: CouponDiscountType.PERCENTAGE,
    example: CouponDiscountType.PERCENTAGE,
    description: 'Discount type: "percentage" (1-100%) or "fixed" (fixed amount in EGP)',
  })
  @IsOptional()
  @IsEnum(CouponDiscountType, { message: 'discountType must be either percentage or fixed' })
  discountType?: CouponDiscountType;

  @ApiProperty({
    example: 20,
    description: 'Discount value: 1 - 100 when discountType is "percentage", or fixed amount (>= 1) when "fixed"',
  })
  @IsNotEmpty({ message: 'Coupon discount value required' })
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  discount: number;
}

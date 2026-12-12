import { IsDateString, IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CouponDiscountType } from '../schema/coupon.schema.js';

export class UpdateCouponDto {
  @ApiPropertyOptional({ example: 'SUMMER25', description: 'Coupon promo code' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'Summer 25% discount', description: 'Coupon description in English' })
  @IsOptional()
  @IsString()
  descriptionEn?: string;

  @ApiPropertyOptional({ example: 'خصم الصيف 25%', description: 'Coupon description in Arabic' })
  @IsOptional()
  @IsString()
  descriptionAr?: string;

  @ApiPropertyOptional({ example: '2026-12-31T23:59:59.000Z', description: 'Expiry date and time' })
  @IsOptional()
  @IsDateString()
  expire?: string;

  @ApiPropertyOptional({
    enum: CouponDiscountType,
    example: CouponDiscountType.FIXED,
    description: 'Discount type: "percentage" (1-100%) or "fixed" (fixed amount in EGP)',
  })
  @IsOptional()
  @IsEnum(CouponDiscountType, { message: 'discountType must be either percentage or fixed' })
  discountType?: CouponDiscountType;

  @ApiPropertyOptional({
    example: 25,
    description: 'Discount value: 1 - 100 when discountType is "percentage", or fixed amount (>= 1) when "fixed"',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  discount?: number;
}

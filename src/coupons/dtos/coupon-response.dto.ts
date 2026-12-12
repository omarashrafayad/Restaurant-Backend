import { Expose, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CouponDiscountType } from '../schema/coupon.schema.js';

export class CouponResponseDto {
  @ApiProperty({ example: '60d0fe4f5311236168a109ca', description: 'Unique coupon identifier' })
  @Expose()
  @Transform(({ obj }) => obj._id?.toString())
  _id: string;

  @ApiProperty({ example: 'DISCOUNT20', description: 'Coupon promo code' })
  @Expose()
  name: string;

  @ApiPropertyOptional({ example: '20% off on your entire order', description: 'Coupon description in English' })
  @Expose()
  descriptionEn?: string;

  @ApiPropertyOptional({ example: 'خصم 20% على طلبك بالكامل', description: 'Coupon description in Arabic' })
  @Expose()
  descriptionAr?: string;

  @ApiProperty({ example: '2026-12-31T23:59:59.000Z', description: 'Coupon expiration date' })
  @Expose()
  expire: Date;

  @ApiProperty({
    enum: CouponDiscountType,
    example: CouponDiscountType.PERCENTAGE,
    description: 'Discount type: percentage or fixed',
  })
  @Expose()
  @Transform(({ obj }) => obj.discountType ?? CouponDiscountType.PERCENTAGE)
  discountType: CouponDiscountType;

  @ApiProperty({ example: 20, description: 'Discount value (percentage 1-100 or fixed amount in EGP)' })
  @Expose()
  discount: number;

  @ApiProperty({ example: 0, description: 'Number of users who have redeemed this coupon (limited to once per user)' })
  @Expose()
  @Transform(({ obj }) => (Array.isArray(obj.usedBy) ? obj.usedBy.length : 0))
  usageCount: number;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  createdAt?: Date;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  updatedAt?: Date;
}

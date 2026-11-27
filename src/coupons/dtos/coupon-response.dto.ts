import { Expose, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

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

  @ApiProperty({ example: 20, description: 'Discount percentage value' })
  @Expose()
  discount: number;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  createdAt?: Date;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  updatedAt?: Date;
}

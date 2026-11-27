import { Expose, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class DeliveryZoneResponseDto {
  @ApiProperty({ example: '60d0fe4f5311236168a109ca', description: 'Unique delivery zone identifier' })
  @Expose()
  @Transform(({ obj }) => obj._id?.toString())
  _id: string;

  @ApiProperty({ example: 'Madinaty', description: 'Zone name in English' })
  @Expose()
  @Transform(({ obj }) => obj.nameEn || obj.name)
  nameEn: string;

  @ApiPropertyOptional({ example: 'مدينتي', description: 'Zone name in Arabic' })
  @Expose()
  nameAr?: string;

  @ApiProperty({ example: 35, description: 'Delivery fee' })
  @Expose()
  deliveryFee: number;

  @ApiProperty({ example: 40, description: 'Estimated delivery time in minutes' })
  @Expose()
  estimatedDeliveryMinutes: number;

  @ApiProperty({ example: true })
  @Expose()
  isActive: boolean;

  @ApiProperty({ example: 0, description: 'Minimum order amount required' })
  @Expose()
  minOrderAmount: number;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  createdAt?: Date;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  updatedAt?: Date;
}

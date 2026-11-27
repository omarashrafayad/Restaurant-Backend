import { Expose, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PromotionResponseDto {
  @ApiProperty({ example: '60d0fe4f5311236168a109ca', description: 'Unique promotion identifier' })
  @Expose()
  @Transform(({ obj }) => obj._id?.toString())
  _id: string;

  @ApiProperty({ example: 'Friday Burger Deal', description: 'Promotion title in English' })
  @Expose()
  @Transform(({ obj }) => obj.titleEn || obj.title)
  titleEn: string;

  @ApiPropertyOptional({ example: 'عرض برجر الجمعة', description: 'Promotion title in Arabic' })
  @Expose()
  titleAr?: string;

  @ApiPropertyOptional({ example: '20% off all burgers on Fridays', description: 'Promotion description in English' })
  @Expose()
  @Transform(({ obj }) => obj.descriptionEn || obj.description)
  descriptionEn?: string;

  @ApiPropertyOptional({ example: 'خصم 20% على كل البرجر يوم الجمعة', description: 'Promotion description in Arabic' })
  @Expose()
  descriptionAr?: string;

  @ApiProperty({ example: 20 })
  @Expose()
  discountPercentage: number;

  @ApiProperty({ example: 'all' })
  @Expose()
  target: string;

  @ApiPropertyOptional({ example: [] })
  @Expose()
  categories?: any[];

  @ApiPropertyOptional({ example: [] })
  @Expose()
  products?: any[];

  @ApiPropertyOptional({ example: [5] })
  @Expose()
  daysOfWeek?: number[];

  @ApiPropertyOptional({ example: '18:00' })
  @Expose()
  startTime?: string;

  @ApiPropertyOptional({ example: '23:00' })
  @Expose()
  endTime?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../banner.webp' })
  @Expose()
  banner?: string;

  @ApiPropertyOptional({ example: true })
  @Expose()
  notifyCustomers?: boolean;

  /** Whether the promotion is running right now. */
  @ApiPropertyOptional({ example: true })
  @Expose()
  isRunning?: boolean;

  @ApiPropertyOptional({ example: '2026-12-01T00:00:00.000Z' })
  @Expose()
  startDate?: Date;

  @ApiPropertyOptional({ example: '2026-12-31T23:59:59.000Z' })
  @Expose()
  endDate?: Date;

  @ApiProperty({ example: true })
  @Expose()
  isActive: boolean;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  createdAt?: Date;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  updatedAt?: Date;
}

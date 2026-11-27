import { Expose, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ProductResponseDto {
  @ApiProperty({ example: '60d0fe4f5311236168a109ca', description: 'Unique product identifier' })
  @Expose()
  @Transform(({ obj }) => obj._id?.toString())
  _id: string;

  @ApiProperty({ example: 'Classic Beef Burger', description: 'Product name in English' })
  @Expose()
  @Transform(({ obj }) => obj.nameEn || obj.title || obj.name)
  nameEn: string;

  @ApiPropertyOptional({ example: 'برجر لحم كلاسيك', description: 'Product name in Arabic' })
  @Expose()
  @Transform(({ obj }) => obj.nameAr || obj.titleAr)
  nameAr?: string;

  @ApiPropertyOptional({ example: 'classic-beef-burger' })
  @Expose()
  slug?: string;

  @ApiPropertyOptional({ example: '150g beef patty, cheddar, lettuce and house sauce', description: 'Product description in English' })
  @Expose()
  @Transform(({ obj }) => obj.descriptionEn || obj.description)
  descriptionEn?: string;

  @ApiPropertyOptional({ example: 'قطعة لحم 150 جرام مع شيدر وخس وطماطم وصوص البيت', description: 'Product description in Arabic' })
  @Expose()
  descriptionAr?: string;

  @ApiProperty({ example: true, description: 'Availability status' })
  @Expose()
  isAvailable: boolean;

  @ApiProperty({ example: false, description: 'Whether stock tracking is enabled' })
  @Expose()
  trackStock: boolean;

  @ApiProperty({ example: 50, description: 'Available quantity' })
  @Expose()
  quantity: number;

  @ApiProperty({ example: 10, description: 'Number of units sold' })
  @Expose()
  sold: number;

  @ApiProperty({ example: 150, description: 'Base product price' })
  @Expose()
  price: number;

  @ApiPropertyOptional({ example: 130, description: 'Price after permanent discount' })
  @Expose()
  priceAfterDiscount?: number;

  @ApiProperty({ example: [] })
  @Expose()
  colors: string[];

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../burger.webp' })
  @Expose()
  imageCover?: string;

  @ApiProperty({ example: [] })
  @Expose()
  images: string[];

  @ApiProperty({ example: { _id: '60d0fe4f5311236168a109ca', nameEn: 'Burgers', nameAr: 'برجر' } })
  @Expose()
  category: any;

  @ApiProperty({ example: [] })
  @Expose()
  subcategories: any[];

  @ApiPropertyOptional({ example: { _id: '60d0fe4f5311236168a109cc', nameEn: 'Angus', nameAr: 'أنجوس' } })
  @Expose()
  brand?: any;

  @ApiProperty({ example: 4.8 })
  @Expose()
  ratingsAverage: number;

  @ApiProperty({ example: 25 })
  @Expose()
  ratingsQuantity: number;

  @ApiProperty({ example: false })
  @Expose()
  new: boolean;

  /** Price the customer pays right now (sale price / active promotion applied). */
  @ApiPropertyOptional({ example: 120, description: 'Final price after all applicable discounts' })
  @Expose()
  finalPrice?: number;

  @ApiPropertyOptional({ example: null })
  @Expose()
  activePromotion?: any;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  createdAt?: Date;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  updatedAt?: Date;
}

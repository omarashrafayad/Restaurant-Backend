import { Expose, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SubCategoryResponseDto {
  @ApiProperty({ example: '60d0fe4f5311236168a109cb', description: 'Unique subcategory identifier' })
  @Expose()
  @Transform(({ obj }) => obj._id?.toString())
  _id: string;

  @ApiProperty({ example: 'Mobile Phones', description: 'SubCategory name in English' })
  @Expose()
  @Transform(({ obj }) => obj.nameEn || obj.name)
  nameEn: string;

  @ApiPropertyOptional({ example: 'هواتف محمولة', description: 'SubCategory name in Arabic' })
  @Expose()
  nameAr?: string;

  @ApiPropertyOptional({ example: 'mobile-phones' })
  @Expose()
  slug?: string;

  @ApiProperty({ example: '60d0fe4f5311236168a109ca', description: 'Parent category ID' })
  @Expose()
  @Transform(({ obj }) => (obj.category?._id ? obj.category._id.toString() : obj.category?.toString()))
  category: string;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  createdAt?: Date;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  updatedAt?: Date;
}

import { Expose, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CategoryResponseDto {
  @ApiProperty({ example: '60d0fe4f5311236168a109ca', description: 'Unique category identifier' })
  @Expose()
  @Transform(({ obj }) => obj._id?.toString())
  _id: string;

  @ApiProperty({ example: 'Electronics', description: 'Category name in English' })
  @Expose()
  @Transform(({ obj }) => obj.nameEn || obj.name)
  nameEn: string;

  @ApiPropertyOptional({ example: 'إلكترونيات', description: 'Category name in Arabic' })
  @Expose()
  nameAr?: string;

  @ApiPropertyOptional({ example: 'electronics' })
  @Expose()
  slug?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../category.webp' })
  @Expose()
  image?: string;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  createdAt?: Date;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  updatedAt?: Date;
}

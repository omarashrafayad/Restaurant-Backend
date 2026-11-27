import { Expose, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class BrandResponseDto {
  @ApiProperty({ example: '60d0fe4f5311236168a109cc', description: 'Unique brand identifier' })
  @Expose()
  @Transform(({ obj }) => obj._id?.toString())
  _id: string;

  @ApiProperty({ example: 'Apple', description: 'Brand name in English' })
  @Expose()
  @Transform(({ obj }) => obj.nameEn || obj.name)
  nameEn: string;

  @ApiPropertyOptional({ example: 'آبل', description: 'Brand name in Arabic' })
  @Expose()
  nameAr?: string;

  @ApiPropertyOptional({ example: 'apple' })
  @Expose()
  slug?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../brand.webp' })
  @Expose()
  image?: string;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  createdAt?: Date;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  updatedAt?: Date;
}

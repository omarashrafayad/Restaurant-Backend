import { IsMongoId, IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSubCategoryDto {
  @ApiProperty({ example: 'Mobile Phones', description: 'SubCategory name in English' })
  @IsNotEmpty({ message: 'SubCategory English name is required' })
  @IsString()
  @Length(2, 64, { message: 'SubCategory English name must be between 2 and 64 characters' })
  nameEn: string;

  @ApiPropertyOptional({ example: 'هواتف محمولة', description: 'SubCategory name in Arabic' })
  @IsOptional()
  @IsString()
  @Length(2, 64)
  nameAr?: string;

  @ApiProperty({ example: '60d0fe4f5311236168a109ca', description: 'Parent category ID' })
  @IsNotEmpty({ message: 'Parent category ID is required' })
  @IsMongoId({ message: 'Invalid category ID format' })
  category: string;
}

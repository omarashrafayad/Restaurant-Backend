import { IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Electronics', description: 'Category name in English' })
  @IsNotEmpty({ message: 'Category English name is required' })
  @IsString()
  @Length(2, 64, { message: 'Category English name must be between 2 and 64 characters' })
  nameEn: string;

  @ApiPropertyOptional({ example: 'إلكترونيات', description: 'Category name in Arabic' })
  @IsOptional()
  @IsString()
  @Length(2, 64)
  nameAr?: string;

  @ApiPropertyOptional({ type: 'string', format: 'binary', description: 'Category image file' })
  @IsOptional()
  @IsString()
  image?: string;
}

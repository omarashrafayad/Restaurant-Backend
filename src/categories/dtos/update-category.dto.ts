import { IsOptional, IsString, Length } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateCategoryDto {
  @ApiPropertyOptional({ example: 'Electronics', description: 'Category name in English' })
  @IsOptional()
  @IsString()
  @Length(2, 64)
  nameEn?: string;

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

import { IsMongoId, IsOptional, IsString, Length } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateSubCategoryDto {
  @ApiPropertyOptional({ example: 'Smartphones', description: 'SubCategory name in English' })
  @IsOptional()
  @IsString()
  @Length(2, 64)
  nameEn?: string;

  @ApiPropertyOptional({ example: 'هواتف ذكية', description: 'SubCategory name in Arabic' })
  @IsOptional()
  @IsString()
  @Length(2, 64)
  nameAr?: string;

  @ApiPropertyOptional({ example: '60d0fe4f5311236168a109ca', description: 'Parent category ID' })
  @IsOptional()
  @IsMongoId()
  category?: string;
}

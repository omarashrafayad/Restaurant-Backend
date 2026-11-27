import { IsOptional, IsString, Length } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateBrandDto {
  @ApiPropertyOptional({ example: 'Apple', description: 'Brand name in English' })
  @IsOptional()
  @IsString()
  @Length(2, 64)
  nameEn?: string;

  @ApiPropertyOptional({ example: 'آبل', description: 'Brand name in Arabic' })
  @IsOptional()
  @IsString()
  @Length(2, 64)
  nameAr?: string;

  @ApiPropertyOptional({ type: 'string', format: 'binary', description: 'Brand image file' })
  @IsOptional()
  @IsString()
  image?: string;
}

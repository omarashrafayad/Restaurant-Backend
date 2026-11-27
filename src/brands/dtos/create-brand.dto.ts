import { IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBrandDto {
  @ApiProperty({ example: 'Apple', description: 'Brand name in English' })
  @IsNotEmpty({ message: 'Brand English name is required' })
  @IsString()
  @Length(2, 64, { message: 'Brand English name must be between 2 and 64 characters' })
  nameEn: string;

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

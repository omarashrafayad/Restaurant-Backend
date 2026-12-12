import { IsBoolean, IsIn, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

const toBoolean = ({ value }: { value: unknown }) =>
  value === 'true' || value === true ? true : value === 'false' || value === false ? false : value;

const SORTABLE = ['price', '-price', 'createdAt', '-createdAt', 'nameEn', '-nameEn'];

export class QueryAddonsDto {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ example: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional({ example: true, description: 'Return all addons without pagination limit' })
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean()
  ignoreLimit?: boolean;

  @ApiPropertyOptional({ enum: SORTABLE, example: 'price' })
  @IsOptional()
  @IsIn(SORTABLE)
  sort?: string;

  @ApiPropertyOptional({ example: 'بطاطس', description: 'Search in English or Arabic name' })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiPropertyOptional({ example: true, description: 'Filter by availability (staff manage endpoint)' })
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean()
  available?: boolean;
}

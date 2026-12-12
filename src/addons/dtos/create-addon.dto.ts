import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString, Length, Max, MaxLength, Min } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const toBoolean = ({ value }: { value: unknown }) =>
  value === 'true' || value === true ? true : value === 'false' || value === false ? false : value;

export class CreateAddonDto {
  @ApiProperty({ example: 'Small Fries Packet', description: 'Addon name in English' })
  @IsNotEmpty({ message: 'Addon English name is required' })
  @IsString()
  @Length(2, 100, { message: 'English name must be between 2 and 100 characters' })
  nameEn: string;

  @ApiPropertyOptional({ example: 'باكت بطاطس صغير', description: 'Addon name in Arabic' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  nameAr?: string;

  @ApiProperty({ example: 30, description: 'Addon price in EGP' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100000)
  price: number;

  @ApiPropertyOptional({ example: true, default: true, description: 'Availability status' })
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean()
  isAvailable?: boolean;
}

import {
  IsBoolean,
  IsLatitude,
  IsLongitude,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';

export class CoordinatesDto {
  @ApiProperty({
    example: 30.095,
    description: 'Latitude inside Madinaty (30.065–30.125) or El Shorouk (30.110–30.185), Egypt',
  })
  @Type(() => Number)
  @IsLatitude()
  lat: number;

  @ApiProperty({
    example: 31.635,
    description: 'Longitude inside Madinaty (31.600–31.690) or El Shorouk (31.590–31.680), Egypt',
  })
  @Type(() => Number)
  @IsLongitude()
  lng: number;
}

/** Delivery address. `zone` comes from GET /delivery-zones/active or is auto-detected from coordinates in Madinaty / El Shorouk. */
export class AddressDto {
  @ApiPropertyOptional({ example: 'المنزل', description: 'Address label (e.g. Home, Work, المنزل, العمل)' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  alias?: string;

  @ApiPropertyOptional({
    example: '665f1c2e9b1e8a0012345678',
    description: 'Delivery zone id (optional if coordinates inside Madinaty or El Shorouk are provided)',
  })
  @ValidateIf((o) => !o.coordinates || o.zone !== undefined)
  @IsNotEmpty({ message: 'Please choose your area or provide coordinates' })
  @IsMongoId({ message: 'Invalid delivery zone' })
  zone?: string;

  @ApiProperty({ example: 'المجموعة 12، عمارة 5', description: 'Address details in Arabic or English' })
  @IsNotEmpty({ message: 'Address details are required' })
  @IsString()
  @MaxLength(300)
  details: string;

  @ApiPropertyOptional({ example: 'B12' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  building?: string;

  @ApiPropertyOptional({ example: '3' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  floor?: string;

  @ApiPropertyOptional({ example: '12' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  apartment?: string;

  @ApiPropertyOptional({ example: 'Next to the pharmacy' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  landmark?: string;

  @ApiPropertyOptional({ example: '01012345678', description: 'Defaults to the account phone' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ type: CoordinatesDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => CoordinatesDto)
  coordinates?: CoordinatesDto;

  @ApiPropertyOptional({ example: 'https://maps.google.com/?q=30.095,31.635' })
  @IsOptional()
  @IsUrl({ require_protocol: true }, { message: 'locationUrl must be a valid link' })
  @MaxLength(500)
  locationUrl?: string;

  @ApiPropertyOptional({ example: '11835' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  postalCode?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}

export class UpdateAddressDto extends PartialType(AddressDto) {}

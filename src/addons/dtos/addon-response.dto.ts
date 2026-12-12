import { Expose, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AddonResponseDto {
  @ApiProperty({ example: '60d0fe4f5311236168a109ca', description: 'Unique addon identifier' })
  @Expose()
  @Transform(({ obj }) => obj._id?.toString())
  _id: string;

  @ApiProperty({ example: 'Small Fries Packet', description: 'Addon name in English' })
  @Expose()
  nameEn: string;

  @ApiPropertyOptional({ example: 'باكت بطاطس صغير', description: 'Addon name in Arabic' })
  @Expose()
  nameAr?: string;

  @ApiProperty({ example: 30, description: 'Addon price in EGP' })
  @Expose()
  price: number;

  @ApiProperty({ example: true, description: 'Availability status' })
  @Expose()
  isAvailable: boolean;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  createdAt?: Date;

  @ApiPropertyOptional({ example: '2026-11-26T22:00:00.000Z' })
  @Expose()
  updatedAt?: Date;
}

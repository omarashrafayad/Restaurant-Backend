import { IsIn, IsNotEmpty, IsOptional, IsString, MaxLength, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDeviceDto {
  @ApiProperty({ description: 'FCM registration token' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(4096)
  token: string;

  @ApiPropertyOptional({ enum: ['android', 'ios', 'web'], default: 'android' })
  @IsOptional()
  @IsIn(['android', 'ios', 'web'])
  platform?: string;

  @ApiPropertyOptional({ enum: ['customer', 'dashboard'], default: 'customer', description: 'dashboard = restaurant cashier/staff app' })
  @IsOptional()
  @IsIn(['customer', 'dashboard'])
  app?: string;

  @ApiPropertyOptional({ enum: ['ar', 'en'], default: 'ar', description: 'Device language preference' })
  @IsOptional()
  @IsIn(['ar', 'en'])
  lang?: string;
}

export class BroadcastDto {
  @ApiProperty({ example: '20% off today only!', description: 'Broadcast notification title in English' })
  @IsNotEmpty({ message: 'titleEn is required' })
  @IsString()
  @MaxLength(100)
  titleEn: string;

  @ApiPropertyOptional({ example: 'خصم 20% النهارده بس!', description: 'Broadcast notification title in Arabic' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  titleAr?: string;

  @ApiProperty({ example: 'On all burgers until midnight', description: 'Broadcast notification body in English' })
  @IsNotEmpty({ message: 'bodyEn is required' })
  @IsString()
  @MaxLength(500)
  bodyEn: string;

  @ApiPropertyOptional({ example: 'على كل البرجر لحد الساعة 12 بالليل', description: 'Broadcast notification body in Arabic' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bodyAr?: string;
}

export class InboxQueryDto {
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
  @Max(50)
  limit?: number;
}

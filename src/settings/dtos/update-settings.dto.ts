import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { HHMM_REGEX } from '../../common/utils/time.util.js';

export class OpeningHoursDto {
  @ApiProperty({ example: 5, description: '0 = Sunday ... 6 = Saturday' })
  @IsInt()
  @Min(0)
  @Max(6)
  day: number;

  @ApiPropertyOptional({ example: '12:00', description: 'Opening time in HH:mm (required unless closed = true)' })
  @ValidateIf((o) => !o.closed || o.open !== undefined)
  @Matches(HHMM_REGEX, { message: 'open must be HH:mm' })
  open?: string;

  @ApiPropertyOptional({ example: '02:00', description: 'Closing time in HH:mm; may be after midnight (required unless closed = true)' })
  @ValidateIf((o) => !o.closed || o.close !== undefined)
  @Matches(HHMM_REGEX, { message: 'close must be HH:mm' })
  close?: string;

  @ApiPropertyOptional({ example: false, default: false, description: 'Set true to mark this day as closed' })
  @IsOptional()
  @IsBoolean()
  closed?: boolean;
}

export class UpdateSettingsDto {
  @ApiPropertyOptional({ example: 'Take Five', description: 'Store name in English' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  nameEn?: string;

  @ApiPropertyOptional({ example: 'تيك فايف', description: 'Store name in Arabic' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  nameAr?: string;

  @ApiPropertyOptional({ example: 'Best burger joint in town', description: 'Store description in English' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  descriptionEn?: string;

  @ApiPropertyOptional({ example: 'أفضل مطعم برجر في المدينة', description: 'Store description in Arabic' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  descriptionAr?: string;

  @ApiPropertyOptional({ example: '01000000000' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ example: '0225555555' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  secondaryPhone?: string;

  @ApiPropertyOptional({ example: '201000000000' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  whatsapp?: string;

  @ApiPropertyOptional({ example: 'Madinaty, B2 Mall', description: 'Store address in English' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  addressEn?: string;

  @ApiPropertyOptional({ example: 'مدينتي، مول B2', description: 'Store address in Arabic' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  addressAr?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  acceptingOrders?: boolean;

  @ApiPropertyOptional({ example: 'We are fully booked, back in 30 minutes', description: 'Paused orders message in English' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  pausedMessageEn?: string;

  @ApiPropertyOptional({ example: 'المطعم مزدحم حالياً، سنعاود استقبال الطلبات خلال 30 دقيقة', description: 'Paused orders message in Arabic' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  pausedMessageAr?: string;

  @ApiPropertyOptional({ type: [OpeningHoursDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(14)
  @ValidateNested({ each: true })
  @Type(() => OpeningHoursDto)
  openingHours?: OpeningHoursDto[];

  @ApiPropertyOptional({
    example: 'Sorry, we are currently closed. Please order during working hours.',
    description: 'Custom error message in English when ordering outside working hours',
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  closedMessageEn?: string;

  @ApiPropertyOptional({
    example: 'عذراً، المطعم مغلق حالياً. يمكنك الطلب خلال مواعيد العمل فقط',
    description: 'Custom error message in Arabic when ordering outside working hours',
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  closedMessageAr?: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  taxPercentage?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  allowCustomerCancelWhilePending?: boolean;

  @ApiPropertyOptional({ example: 45 })
  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(300)
  defaultEstimatedDeliveryMinutes?: number;

  @ApiPropertyOptional({ example: ['خارج نطاق التوصيل', 'لا يوجد مناديب متاحين حالياً'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(120, { each: true })
  rejectionReasons?: string[];
}

export class ToggleOrdersDto {
  @ApiProperty({ example: false })
  @IsBoolean()
  acceptingOrders: boolean;

  @ApiPropertyOptional({ example: 'Back in 30 minutes' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  pausedMessageEn?: string;

  @ApiPropertyOptional({ example: 'سنعاود استقبال الطلبات خلال 30 دقيقة' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  pausedMessageAr?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  pausedMessage?: string;
}

export class UpdateOpeningHoursDto {
  @ApiPropertyOptional({
    type: [OpeningHoursDto],
    description: 'Per-day schedule (0=Sun..6=Sat). Pass [] for 24/7. Alternatively use dailyOpen & dailyClose for uniform daily hours.',
    example: [
      { day: 0, open: '12:00', close: '02:00', closed: false },
      { day: 1, open: '12:00', close: '02:00', closed: false },
      { day: 2, open: '12:00', close: '02:00', closed: false },
      { day: 3, open: '12:00', close: '02:00', closed: false },
      { day: 4, open: '12:00', close: '02:00', closed: false },
      { day: 5, open: '14:00', close: '03:00', closed: false },
      { day: 6, open: '12:00', close: '02:00', closed: false },
    ],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(14)
  @ValidateNested({ each: true })
  @Type(() => OpeningHoursDto)
  openingHours?: OpeningHoursDto[];

  @ApiPropertyOptional({
    example: '12:00',
    description: 'Quick daily shortcut: opening time (HH:mm) applied to all 7 days (requires dailyClose)',
  })
  @ValidateIf((o) => o.dailyClose !== undefined || o.dailyOpen !== undefined)
  @Matches(HHMM_REGEX, { message: 'dailyOpen must be HH:mm' })
  dailyOpen?: string;

  @ApiPropertyOptional({
    example: '02:00',
    description: 'Quick daily shortcut: closing time (HH:mm, may be after midnight) applied to all 7 days (requires dailyOpen)',
  })
  @ValidateIf((o) => o.dailyOpen !== undefined || o.dailyClose !== undefined)
  @Matches(HHMM_REGEX, { message: 'dailyClose must be HH:mm' })
  dailyClose?: string;

  @ApiPropertyOptional({
    example: [5],
    description: 'Optional list of closed weekdays (0=Sun..6=Sat) when using dailyOpen/dailyClose',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(7)
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(6, { each: true })
  closedDays?: number[];

  @ApiPropertyOptional({
    example: 'Sorry, we are currently closed. Please order during working hours.',
    description: 'Custom error message in English when ordering outside working hours',
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  closedMessageEn?: string;

  @ApiPropertyOptional({
    example: 'عذراً، لا يمكن إتمام الطلب خارج مواعيد العمل',
    description: 'Custom error message in Arabic when ordering outside working hours',
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  closedMessageAr?: string;
}

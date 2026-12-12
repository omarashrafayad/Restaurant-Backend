import {
  IsArray,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MAX_ITEM_QUANTITY } from '../schema/cart.schema.js';

export class CartAddonDto {
  @ApiProperty({ example: '60d0fe4f5311236168a109cb', description: 'Addon ID (e.g. Small Fries Packet)' })
  @IsNotEmpty({ message: 'Addon ID is required' })
  @IsMongoId({ message: 'Invalid addon ID' })
  addonId: string;

  @ApiPropertyOptional({ example: 1, default: 1, minimum: 1, maximum: MAX_ITEM_QUANTITY, description: 'Addon quantity' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_ITEM_QUANTITY)
  quantity?: number;
}

export class AddToCartDto {
  @ApiProperty({ example: '60d0fe4f5311236168a109ca' })
  @IsNotEmpty({ message: 'Product ID is required' })
  @IsMongoId({ message: 'Invalid product ID' })
  productId: string;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_ITEM_QUANTITY)
  quantity?: number;

  @ApiPropertyOptional({
    type: [CartAddonDto],
    description: 'Optional addons/extras for this item (e.g. [{ addonId: "...", quantity: 1 }])',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CartAddonDto)
  addons?: CartAddonDto[];

  @ApiPropertyOptional({ example: 'بدون بصل وبدون مشروم' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  notes?: string;

  @ApiPropertyOptional({ example: '' })
  @IsOptional()
  @IsString()
  color?: string;
}

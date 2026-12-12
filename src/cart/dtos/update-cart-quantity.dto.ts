import { IsArray, IsInt, IsOptional, IsString, Max, MaxLength, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { MAX_ITEM_QUANTITY } from '../schema/cart.schema.js';
import { CartAddonDto } from './add-to-cart.dto.js';

export class UpdateCartQuantityDto {
  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_ITEM_QUANTITY)
  quantity?: number;

  @ApiPropertyOptional({
    type: [CartAddonDto],
    description: 'Replace addons/extras for this cart item (send [] to remove all addons)',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CartAddonDto)
  addons?: CartAddonDto[];

  @ApiPropertyOptional({ example: 'Extra spicy' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  notes?: string;
}

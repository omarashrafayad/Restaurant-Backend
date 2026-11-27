import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiBody, ApiParam, ApiQuery, ApiConsumes } from '@nestjs/swagger';
import { CreatePromotionDto } from '../dtos/create-promotion.dto.js';
import { UpdatePromotionDto } from '../dtos/update-promotion.dto.js';
import { ApplyQuickDiscountDto, RemoveQuickDiscountDto } from '../dtos/quick-discount.dto.js';
import { PromotionResponseDto } from '../dtos/promotion-response.dto.js';
import { ApiPaginatedResponse, ApiItemResponse } from '../../common/swagger/api-response.decorator.js';

export function CreatePromotionSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Create a new promotion (Bilingual titleEn & titleAr)',
      description: 'Creates a promotion with titleEn, titleAr, descriptionEn, descriptionAr, schedule rules, and banner image.',
    }),
    ApiConsumes('multipart/form-data'),
    ApiBody({ type: CreatePromotionDto }),
    ApiItemResponse(PromotionResponseDto, 201, 'Promotion created successfully'),
    ApiResponse({ status: 400, description: 'Validation error' }),
  );
}

export function FindAllPromotionsSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get all promotions with bilingual search and pagination',
      description: 'Search supports Arabic or English keywords in title or description.',
    }),
    ApiQuery({ name: 'page', required: false, type: Number, example: 1 }),
    ApiQuery({ name: 'limit', required: false, type: Number, example: 10 }),
    ApiQuery({ name: 'keyword', required: false, type: String, description: 'Search keyword (Arabic or English)', example: 'برجر' }),
    ApiPaginatedResponse(PromotionResponseDto, 'Paginated list of promotions returned'),
  );
}

export function FindPromotionByIdSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Get promotion by id' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiItemResponse(PromotionResponseDto, 200, 'Promotion details returned'),
    ApiResponse({ status: 404, description: 'Promotion not found' }),
  );
}

export function UpdatePromotionSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update promotion by id (Bilingual titleEn & titleAr)',
      description: 'Update titleEn, titleAr, descriptionEn, descriptionAr, or schedule.',
    }),
    ApiConsumes('multipart/form-data'),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiBody({ type: UpdatePromotionDto }),
    ApiItemResponse(PromotionResponseDto, 200, 'Promotion updated successfully'),
    ApiResponse({ status: 404, description: 'Promotion not found' }),
  );
}

export function DeletePromotionSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete promotion by id' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiResponse({ status: 204, description: 'Promotion deleted' }),
    ApiResponse({ status: 404, description: 'Promotion not found' }),
  );
}

export function ActivePromotionsSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Get currently active promotions for today' }),
    ApiResponse({ status: 200, description: 'List of active promotions' }),
  );
}

export function QuickApplySwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Quickly apply percentage discount to products or categories' }),
    ApiBody({ type: ApplyQuickDiscountDto }),
    ApiResponse({ status: 200, description: 'Discount applied to products' }),
  );
}

export function QuickRemoveSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Quickly remove percentage discounts from products' }),
    ApiBody({ type: RemoveQuickDiscountDto }),
    ApiResponse({ status: 200, description: 'Discounts removed from products' }),
  );
}

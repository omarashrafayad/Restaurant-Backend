import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiBody, ApiParam, ApiQuery, ApiConsumes } from '@nestjs/swagger';
import { CreateBrandDto } from '../dtos/create-brand.dto.js';
import { UpdateBrandDto } from '../dtos/update-brand.dto.js';
import { BrandResponseDto } from '../dtos/brand-response.dto.js';
import { ApiPaginatedResponse, ApiItemResponse } from '../../common/swagger/api-response.decorator.js';

export function CreateBrandSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Create a new brand (Bilingual nameEn & nameAr)',
      description: 'Creates a brand with nameEn, nameAr, and optional image file.',
    }),
    ApiConsumes('multipart/form-data'),
    ApiBody({ type: CreateBrandDto }),
    ApiItemResponse(BrandResponseDto, 201, 'Brand created successfully'),
    ApiResponse({ status: 400, description: 'Brand already exists / validation error' }),
  );
}

export function FindAllBrandsSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get all brands with pagination and bilingual search',
      description: 'Search supports keywords in Arabic or English across brand names.',
    }),
    ApiQuery({ name: 'page', required: false, type: Number, example: 1 }),
    ApiQuery({ name: 'limit', required: false, type: Number, example: 10 }),
    ApiQuery({ name: 'keyword', required: false, type: String, description: 'Search keyword (Arabic or English)', example: 'آبل' }),
    ApiPaginatedResponse(BrandResponseDto, 'Paginated list of brands returned'),
  );
}

export function FindBrandByIdSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Get brand by id' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiItemResponse(BrandResponseDto, 200, 'Brand details returned'),
    ApiResponse({ status: 404, description: 'Brand not found' }),
  );
}

export function UpdateBrandSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update brand by id (Bilingual nameEn & nameAr)',
      description: 'Update nameEn, nameAr, or brand image.',
    }),
    ApiConsumes('multipart/form-data'),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiBody({ type: UpdateBrandDto }),
    ApiItemResponse(BrandResponseDto, 200, 'Brand updated successfully'),
    ApiResponse({ status: 404, description: 'Brand not found' }),
  );
}

export function DeleteBrandSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete brand by id' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiResponse({ status: 204, description: 'Brand deleted' }),
    ApiResponse({ status: 404, description: 'Brand not found' }),
  );
}

import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiBody, ApiParam, ApiQuery } from '@nestjs/swagger';
import { CreateSubCategoryDto } from '../dtos/create-subcategory.dto.js';
import { UpdateSubCategoryDto } from '../dtos/update-subcategory.dto.js';
import { SubCategoryResponseDto } from '../dtos/subcategory-response.dto.js';
import { ApiPaginatedResponse, ApiItemResponse } from '../../common/swagger/api-response.decorator.js';

export function CreateSubCategorySwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Create a new subcategory (Bilingual nameEn & nameAr)',
      description: 'Creates a subcategory with nameEn, nameAr, and parent category.',
    }),
    ApiBody({ type: CreateSubCategoryDto }),
    ApiItemResponse(SubCategoryResponseDto, 201, 'SubCategory created successfully'),
    ApiResponse({ status: 400, description: 'SubCategory already exists / validation error' }),
  );
}

export function FindAllSubCategoriesSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get all subcategories with pagination and bilingual search',
      description: 'Search supports keywords in Arabic or English across subcategory names.',
    }),
    ApiQuery({ name: 'page', required: false, type: Number, example: 1 }),
    ApiQuery({ name: 'limit', required: false, type: Number, example: 10 }),
    ApiQuery({ name: 'keyword', required: false, type: String, description: 'Search keyword (Arabic or English)', example: 'هواتف' }),
    ApiPaginatedResponse(SubCategoryResponseDto, 'Paginated list of subcategories returned'),
  );
}

export function FindSubCategoryByIdSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Get subcategory by id' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiItemResponse(SubCategoryResponseDto, 200, 'SubCategory details returned'),
    ApiResponse({ status: 404, description: 'SubCategory not found' }),
  );
}

export function UpdateSubCategorySwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update subcategory by id (Bilingual nameEn & nameAr)',
      description: 'Update nameEn, nameAr, or parent category.',
    }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiBody({ type: UpdateSubCategoryDto }),
    ApiItemResponse(SubCategoryResponseDto, 200, 'SubCategory updated successfully'),
    ApiResponse({ status: 404, description: 'SubCategory not found' }),
  );
}

export function DeleteSubCategorySwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete subcategory by id' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiResponse({ status: 204, description: 'SubCategory deleted' }),
    ApiResponse({ status: 404, description: 'SubCategory not found' }),
  );
}

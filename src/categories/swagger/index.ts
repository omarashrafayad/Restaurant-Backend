import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiBody, ApiParam, ApiQuery, ApiConsumes } from '@nestjs/swagger';
import { CreateCategoryDto } from '../dtos/create-category.dto.js';
import { UpdateCategoryDto } from '../dtos/update-category.dto.js';
import { CategoryResponseDto } from '../dtos/category-response.dto.js';
import { ApiPaginatedResponse, ApiItemResponse } from '../../common/swagger/api-response.decorator.js';

export function CreateCategorySwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Create a new category (Bilingual nameEn & nameAr)',
      description: 'Creates a category with nameEn, nameAr, and optional image file.',
    }),
    ApiConsumes('multipart/form-data'),
    ApiBody({ type: CreateCategoryDto }),
    ApiItemResponse(CategoryResponseDto, 201, 'Category created successfully'),
    ApiResponse({ status: 400, description: 'Category already exists / validation error' }),
  );
}

export function FindAllCategoriesSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get all categories with pagination and bilingual search',
      description: 'Search supports keywords in Arabic or English across category names.',
    }),
    ApiQuery({ name: 'page', required: false, type: Number, example: 1 }),
    ApiQuery({ name: 'limit', required: false, type: Number, example: 10 }),
    ApiQuery({ name: 'keyword', required: false, type: String, description: 'Search keyword (Arabic or English)', example: 'إلكترونيات' }),
    ApiPaginatedResponse(CategoryResponseDto, 'Paginated list of categories'),
  );
}

export function FindCategoryByIdSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Get category by id' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiItemResponse(CategoryResponseDto, 200, 'Category details returned'),
    ApiResponse({ status: 404, description: 'Category not found' }),
  );
}

export function UpdateCategorySwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update category by id (Bilingual nameEn & nameAr)',
      description: 'Update nameEn, nameAr, or category image.',
    }),
    ApiConsumes('multipart/form-data'),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiBody({ type: UpdateCategoryDto }),
    ApiItemResponse(CategoryResponseDto, 200, 'Category updated successfully'),
    ApiResponse({ status: 404, description: 'Category not found' }),
  );
}

export function DeleteCategorySwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete category by id' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiResponse({ status: 204, description: 'Category deleted' }),
    ApiResponse({ status: 404, description: 'Category not found' }),
  );
}

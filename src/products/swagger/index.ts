import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiBody, ApiParam, ApiQuery, ApiConsumes } from '@nestjs/swagger';
import { CreateProductDto } from '../dtos/create-product.dto.js';
import { UpdateProductDto } from '../dtos/update-product.dto.js';
import { ProductResponseDto } from '../dtos/product-response.dto.js';
import { ApiPaginatedResponse, ApiItemResponse } from '../../common/swagger/api-response.decorator.js';

export function CreateProductSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Create a new product with imageCover and images (Bilingual nameEn & nameAr)',
      description: 'Creates a product with nameEn, nameAr, descriptionEn, descriptionAr, and uploaded images as multipart/form-data.',
    }),
    ApiConsumes('multipart/form-data'),
    ApiBody({ type: CreateProductDto }),
    ApiItemResponse(ProductResponseDto, 201, 'Product created successfully'),
    ApiResponse({ status: 400, description: 'Validation error / Subcategories do not belong to Category' }),
  );
}

export function FindAllProductsSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get all products with filtering, bilingual search, sorting, and pagination',
      description: 'Search supports keyword matching across English/Arabic names and descriptions.',
    }),
    ApiQuery({ name: 'page', required: false, type: Number, example: 1 }),
    ApiQuery({ name: 'limit', required: false, type: Number, example: 10 }),
    ApiQuery({ name: 'sort', required: false, type: String, example: '-price' }),
    ApiQuery({ name: 'fields', required: false, type: String }),
    ApiQuery({ name: 'keyword', required: false, type: String, description: 'Search in Arabic or English', example: 'برجر' }),
    ApiQuery({ name: 'category', required: false, type: String }),
    ApiQuery({ name: 'brand', required: false, type: String }),
    ApiPaginatedResponse(ProductResponseDto, 'Paginated list of products returned'),
  );
}

export function FindProductByIdSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Get product by id (includes bilingual nameEn/nameAr and descriptions)' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiItemResponse(ProductResponseDto, 200, 'Product details returned'),
    ApiResponse({ status: 404, description: 'Product not found' }),
  );
}

export function UpdateProductSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update product by id (Bilingual nameEn & nameAr)',
      description: 'Update nameEn, nameAr, descriptionEn, descriptionAr, price, availability, or images.',
    }),
    ApiConsumes('multipart/form-data'),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiBody({ type: UpdateProductDto }),
    ApiItemResponse(ProductResponseDto, 200, 'Product updated successfully'),
    ApiResponse({ status: 404, description: 'Product not found' }),
  );
}

export function DeleteProductSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete product by id' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiResponse({ status: 204, description: 'Product deleted' }),
    ApiResponse({ status: 404, description: 'Product not found' }),
  );
}

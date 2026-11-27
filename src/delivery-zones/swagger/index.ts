import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiBody, ApiParam, ApiQuery } from '@nestjs/swagger';
import { CreateDeliveryZoneDto } from '../dtos/create-delivery-zone.dto.js';
import { UpdateDeliveryZoneDto } from '../dtos/update-delivery-zone.dto.js';
import { CheckDeliveryFeeDto } from '../dtos/check-delivery-fee.dto.js';
import { DeliveryZoneResponseDto } from '../dtos/delivery-zone-response.dto.js';
import { ApiPaginatedResponse, ApiItemResponse } from '../../common/swagger/api-response.decorator.js';

export function CreateDeliveryZoneSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Create a new delivery zone (Bilingual nameEn & nameAr)',
      description: 'Creates a delivery zone with nameEn, nameAr, delivery fee, and minimum order amount.',
    }),
    ApiBody({ type: CreateDeliveryZoneDto }),
    ApiItemResponse(DeliveryZoneResponseDto, 201, 'Zone created successfully'),
    ApiResponse({ status: 400, description: 'Zone already exists / validation error' }),
  );
}

export function FindAllDeliveryZonesSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get all delivery zones with bilingual search and pagination',
      description: 'Search supports Arabic or English zone names.',
    }),
    ApiQuery({ name: 'page', required: false, type: Number, example: 1 }),
    ApiQuery({ name: 'limit', required: false, type: Number, example: 10 }),
    ApiQuery({ name: 'keyword', required: false, type: String, description: 'Search keyword (Arabic or English)', example: 'مدينتي' }),
    ApiPaginatedResponse(DeliveryZoneResponseDto, 'Paginated list of delivery zones returned'),
  );
}

export function FindDeliveryZoneByIdSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Get delivery zone by id' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiItemResponse(DeliveryZoneResponseDto, 200, 'Delivery zone details returned'),
    ApiResponse({ status: 404, description: 'Delivery zone not found' }),
  );
}

export function UpdateDeliveryZoneSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update delivery zone by id (Bilingual nameEn & nameAr)',
      description: 'Update nameEn, nameAr, fee, or min order amount.',
    }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiBody({ type: UpdateDeliveryZoneDto }),
    ApiItemResponse(DeliveryZoneResponseDto, 200, 'Delivery zone updated successfully'),
    ApiResponse({ status: 404, description: 'Delivery zone not found' }),
  );
}

export function DeleteDeliveryZoneSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete delivery zone by id' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiResponse({ status: 204, description: 'Delivery zone deleted' }),
    ApiResponse({ status: 404, description: 'Delivery zone not found' }),
  );
}

export function CheckDeliveryFeeSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Check delivery availability and fee for a city/area (Arabic or English)' }),
    ApiQuery({ name: 'city', required: false, type: String, example: 'Madinaty' }),
    ApiResponse({ status: 200, description: 'Delivery availability and fee details returned' }),
  );
}

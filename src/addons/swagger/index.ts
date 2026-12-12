import { applyDecorators } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { CreateAddonDto } from '../dtos/create-addon.dto.js';
import { UpdateAddonDto } from '../dtos/update-addon.dto.js';
import { AddonResponseDto } from '../dtos/addon-response.dto.js';
import { ApiItemResponse, ApiPaginatedResponse } from '../../common/swagger/api-response.decorator.js';

export function CreateAddonSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Create a new addon / extra item (Bilingual nameEn & nameAr)',
      description: 'Creates an extra/addon option (e.g. Small Fries Packet, Combo, Rice, Coleslaw) that customers can add when adding items to cart.',
    }),
    ApiBody({ type: CreateAddonDto }),
    ApiItemResponse(AddonResponseDto, 201, 'Addon created successfully'),
    ApiResponse({ status: 400, description: 'Validation error' }),
  );
}

export function FindAllAddonsSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get all available addons / extras',
      description: 'Public list of available addons for the product/add-to-cart screen.',
    }),
    ApiPaginatedResponse(AddonResponseDto, 'Paginated list of available addons returned'),
  );
}

export function ManageAddonsSwagger() {
  return applyDecorators(
    ApiOperation({
      summary: 'Manage addons (staff — includes unavailable addons)',
      description: 'Admin/Manager endpoint returning all addons including disabled ones.',
    }),
    ApiPaginatedResponse(AddonResponseDto, 'Paginated list of all addons returned'),
  );
}

export function FindAddonByIdSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Get addon by id' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiItemResponse(AddonResponseDto, 200, 'Addon details returned'),
    ApiResponse({ status: 404, description: 'Addon not found' }),
  );
}

export function UpdateAddonSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Update addon by id' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiBody({ type: UpdateAddonDto }),
    ApiItemResponse(AddonResponseDto, 200, 'Addon updated successfully'),
    ApiResponse({ status: 404, description: 'Addon not found' }),
  );
}

export function DeleteAddonSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete addon by id' }),
    ApiParam({ name: 'id', required: true, type: String }),
    ApiResponse({ status: 204, description: 'Addon deleted' }),
    ApiResponse({ status: 404, description: 'Addon not found' }),
  );
}
